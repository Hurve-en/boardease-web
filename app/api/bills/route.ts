import {NextResponse} from "next/server";
import {authorize} from "@/lib/api-auth";
import {CreateBillSchema} from "@/lib/definitions";
import {isUniqueViolation} from "@/lib/db-errors";
import {calculateTotal} from "@/lib/bill-math";
import {
	createBill,
	getBillsForMonth,
	getBillsForTenant,
	getTenantRent,
} from "@/lib/billing";
import {currentBillingMonth} from "@/lib/dashboard";

const corsHeaders = {
	"Access-Control-Allow-Origin": "*",
	"Access-Control-Allow-Methods": "GET, POST, OPTIONS",
	"Access-Control-Allow-Headers": "Content-Type, Authorization",
};

function withCors(response: NextResponse) {
	Object.entries(corsHeaders).forEach(([name, value]) => {
		response.headers.set(name, value);
	});
	return response;
}

export function OPTIONS() {
	return new NextResponse(null, {status: 204, headers: corsHeaders});
}

export async function GET(request: Request) {
	const auth = await authorize(request, ["admin", "tenant"], {headers: corsHeaders});
	if (auth.response) return auth.response;

	const month =
		new URL(request.url).searchParams.get("month") ??
		currentBillingMonth().slice(0, 7);
	if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
		return withCors(
			NextResponse.json({error: "Use month=YYYY-MM."}, {status: 400}),
		);
	}

	try {
		if (auth.user.role === "tenant") {
			return withCors(
				NextResponse.json(
					await getBillsForTenant(auth.user.id, `${month}-01`),
				),
			);
		}
		return withCors(
			NextResponse.json(await getBillsForMonth(`${month}-01`)),
		);
	} catch {
		return withCors(
			NextResponse.json({error: "Failed to load bills."}, {status: 500}),
		);
	}
}

export async function POST(request: Request) {
	const auth = await authorize(request, ["admin"], {headers: corsHeaders});
	if (auth.response) return auth.response;

	const body = await request.json().catch(() => null);

	const parsed = CreateBillSchema.safeParse(body);
	if (!parsed.success) {
		return withCors(
			NextResponse.json(
				{error: parsed.error.issues[0].message},
				{status: 400},
			),
		);
	}

	const {tenantId, billingMonth, dueDate, electricCharge, waterCharge} =
		parsed.data;

	try {
		const tenant = await getTenantRent(tenantId);
		if (!tenant) {
			return withCors(
				NextResponse.json({error: "Tenant not found."}, {status: 404}),
			);
		}

		const rentAmount =
			parsed.data.rentAmount ??
			(tenant.monthlyRent === null ? undefined : Number(tenant.monthlyRent));
		if (rentAmount === undefined) {
			return withCors(
				NextResponse.json(
					{
						error:
							"This tenant has no room assigned. Enter the rent amount or assign a room first.",
					},
					{status: 400},
				),
			);
		}
		if (
			Number(calculateTotal(rentAmount, electricCharge, waterCharge)) >
			99999999.99
		) {
			return withCors(
				NextResponse.json(
					{error: "The total is too large."},
					{status: 400},
				),
			);
		}

		const bill = await createBill({
			tenantId,
			billingMonth,
			dueDate,
			rentAmount,
			electricCharge,
			waterCharge,
		});
		return withCors(NextResponse.json(bill, {status: 201}));
	} catch (error) {
		if (isUniqueViolation(error)) {
			return withCors(
				NextResponse.json(
					{error: "This tenant already has a bill for that month."},
					{status: 409},
				),
			);
		}
		return withCors(
			NextResponse.json({error: "Failed to create bill."}, {status: 500}),
		);
	}
}
