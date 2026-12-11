export async function GET() {
  const csv = `AMY JEWELLERY DESIGNERS,,,,,,,,,,,,,,,,,,,,
,,,,,,,,,,,,,,,,,,,,
Customer :,,M/S RAJKOS JEWELS LLP,,,,,,,,,,,,,,,,,,
,,,,,,,,,,,,,,,,,,,,
,,,,,,Metal,,,,,,Stone,,,,,,,,
Sr.,Item No.,,,Design,,Code,,Gr Wt,Net Wt,,Amt,Code,Size,,Pcs,,Wt,Stone Cast,MRP,Image URL
1,EAR261658659247,EARRING,,,,Gold 22K,,0.83,0.77,,,RND,SMALL,,30,,0.06,2000,120,/uploads/ear-ring.jpg
,E-17981
2,EAR261658659381,EARRING,,,,Gold 22K,,1.15,1.076,,,RND,SMALL,,52,,0.074,2000,148,/uploads/ear-ring-1.jpg
,E-18006 WS
3,NKE2659306120,NECKLACE,,,,Gold 22K,,9.34,8.047,,,RND,SPRL,,16,,0.58,2000,1160,/uploads/necklace.jpg
,NK-6663`;

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition":
        'attachment; filename="jewellery-sample.csv"',
    },
  });
}