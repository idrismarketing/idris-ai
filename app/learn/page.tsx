import Link from "next/link";

const tracks = [
  { level: "START HERE", title: "Marketing foundations", description: "Understand customers, positioning, offers and the basics of building a brand.", lessons: ["Know your customer and market", "Build a clear value proposition", "Choose the right marketing channels", "Set goals and measure results"] },
  { level: "GROW YOUR BUSINESS", title: "Digital marketing in practice", description: "Learn how to use social media, content and advertising to attract the right audience.", lessons: ["Create a practical content plan", "Write stronger adverts and captions", "Understand paid social campaigns", "Read reach, engagement and conversion metrics"] },
  { level: "TRADE WITH CONFIDENCE", title: "Selling and trading across Africa", description: "Build better product listings, serve customers and prepare for cross-border trade.", lessons: ["Create listings that earn trust", "Price products and calculate costs", "Communicate with buyers and suppliers", "Prepare for regional trade and delivery"] },
  { level: "BUILD FOR THE LONG TERM", title: "Business operations and growth", description: "Strengthen customer service, cash-flow habits and repeatable business systems.", lessons: ["Map the customer journey", "Build a simple sales process", "Track revenue and operating costs", "Earn trust through service and consistency"] },
];

export default function LearnPage() {
  return (
    <main style={{minHeight:"100vh",background:"#fcfafb",color:"#211b1e"}}>
      <header style={{padding:"22px clamp(20px,6vw,84px)",borderBottom:"1px solid #eee7eb",display:"flex",justifyContent:"space-between",alignItems:"center",gap:16}}>
        <Link href="/" style={{fontWeight:850,fontSize:25,color:"#711b3d",textDecoration:"none"}}>iDris <span style={{fontSize:10,letterSpacing:2,color:"#766b70"}}>AFRICA CONNECTED</span></Link>
        <Link href="/" style={{color:"#711b3d",fontWeight:700,textDecoration:"none"}}>Back to iDris →</Link>
      </header>
      <section style={{padding:"72px clamp(20px,8vw,120px) 48px",background:"linear-gradient(115deg,#4d1029,#711b3d 65%,#9a536d)",color:"white"}}>
        <div style={{fontSize:12,fontWeight:800,letterSpacing:2,opacity:.8}}>iDRIS LEARNING</div>
        <h1 style={{fontSize:"clamp(38px,6vw,64px)",lineHeight:1.04,maxWidth:850,margin:"18px 0"}}>Learn. Build. Market. Trade.</h1>
        <p style={{fontSize:17,lineHeight:1.7,maxWidth:700,opacity:.9}}>Practical business and marketing education for people building ideas, growing businesses and trading across Africa.</p>
        <p style={{fontSize:12,marginTop:24,opacity:.75}}>A growing learning library · Start with the foundations · Learn at your own pace</p>
      </section>
      <section style={{padding:"48px clamp(20px,8vw,120px) 80px",maxWidth:1400,margin:"auto"}}>
        <div style={{marginBottom:26}}>
          <h2 style={{fontSize:28,margin:"0 0 8px"}}>Learning paths</h2>
          <p style={{color:"#766b70",margin:0,lineHeight:1.6}}>Structured topics designed to turn knowledge into practical action. Lessons are currently presented as a learning roadmap; interactive courses, progress tracking and certificates are not yet enabled.</p>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(250px,1fr))",gap:18}}>
          {tracks.map((track,index)=><article key={track.title} style={{background:"white",border:"1px solid #eee7eb",borderRadius:18,padding:24,boxShadow:"0 8px 24px #4d102908"}}>
            <div style={{fontSize:10,fontWeight:850,letterSpacing:1.5,color:"#8b4560"}}>{track.level}</div>
            <div style={{fontSize:13,color:"#b28a9a",fontWeight:800,marginTop:12}}>0{index+1}</div>
            <h3 style={{fontSize:21,margin:"8px 0"}}>{track.title}</h3>
            <p style={{fontSize:13,lineHeight:1.65,color:"#766b70",minHeight:64}}>{track.description}</p>
            <ul style={{paddingLeft:18,lineHeight:1.9,fontSize:13,color:"#51464b"}}>
              {track.lessons.map(lesson=><li key={lesson}>{lesson}</li>)}
            </ul>
          </article>)}
        </div>
        <div style={{marginTop:28,padding:24,borderRadius:16,background:"#f6edf1",border:"1px solid #efdee5"}}>
          <h3 style={{margin:"0 0 8px",fontSize:19}}>Have a business question?</h3>
          <p style={{margin:"0 0 16px",fontSize:13,lineHeight:1.6,color:"#6d5a62"}}>iDris is being built to connect people with business support, marketing guidance and practical tools. For now, return to the platform to explore the current preview.</p>
          <Link href="/" style={{display:"inline-block",padding:"11px 16px",background:"#711b3d",color:"white",borderRadius:9,textDecoration:"none",fontWeight:750,fontSize:13}}>Explore iDris</Link>
        </div>
      </section>
    </main>
  );
}
