/** @type {import('next').NextConfig} */
const securityHeaders = [
 {key:'X-Content-Type-Options',value:'nosniff'},
 {key:'X-Frame-Options',value:'DENY'},
 {key:'Referrer-Policy',value:'no-referrer'},
 {key:'Permissions-Policy',value:'camera=(), microphone=(), geolocation=(), payment=()'},
 {key:'Strict-Transport-Security',value:'max-age=31536000'},
 {key:'Content-Security-Policy',value:"frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'"}
];
const nextConfig = {poweredByHeader:false,async headers(){return [{source:'/:path*',headers:securityHeaders},{source:'/catalog.html',headers:[{key:'Content-Security-Policy',value:"default-src 'self'; script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/legacy/build/; worker-src 'self' blob: https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/legacy/build/; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self' https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/; frame-src blob:; frame-ancestors 'none'; object-src 'none'; base-uri 'none'; form-action 'none'"}]}]}};
export default nextConfig;
