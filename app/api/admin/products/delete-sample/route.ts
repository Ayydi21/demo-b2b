export async function GET() {
  const csv = `tagNo
TAG001
TAG002
TAG003`;

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition":
        'attachment; filename="sample-delete-products.csv"',
    },
  });
}