import { NextResponse } from 'next/server';

export async function GET() {
  // CSV template with sample rows
  const csv = [
    'name,description,brand,price,discountPercent,section,category,stock,isFeatured,isNewArrival,tags,images',
    'Classic Oxford Shirt,Premium cotton shirt for office wear,Raymond,1299,20,men,Clothing,50,true,false,"formal,shirt,office","https://example.com/img1.jpg,https://example.com/img2.jpg"',
    'Floral Maxi Dress,Chiffon dress with floral print,Zara,2999,15,women,Clothing,30,true,true,"dress,floral,maxi",https://example.com/img3.jpg',
    'LED Sneakers,Light-up sneakers for kids,Skechers,1999,20,kids,Footwear,40,false,true,"LED,kids,sneakers",',
  ].join('\n');

  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv',
      'Content-Disposition': 'attachment; filename="shopsphere-products-template.csv"',
    },
  });
}