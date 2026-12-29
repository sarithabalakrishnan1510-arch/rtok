export async function POST(req) {
  const text = (await req.text()).slice(0, 3000);
  console.error('CLIENT-ERROR', text);
  return new Response(null, { status: 204 });
}
