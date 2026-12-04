export async function GET() {
  const csv = `tagNo,designNo,name,purity,grossWeight,netWeight,price,stockQty,category,imageUrl,description
TAG001,DES001,Gold Ring,22KT,10.500,9.800,0,50,Rings,/uploads/ring.jpg,22KT Gold Ring
TAG002,DES002,Gold Necklace,22KT,25.750,24.900,0,10,Necklaces,/uploads/necklace.jpg,Traditional Gold Necklace
TAG003,DES003,Silver Chain,925,15.300,14.850,0,25,Chains,/uploads/chain.jpg,925 Silver Chain`;

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition":
        'attachment; filename="sample-products.csv"',
    },
  });
}