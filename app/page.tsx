"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight, BriefcaseBusiness, Building2, CalendarDays, Camera, ChevronRight, CircleHelp, Gavel, Heart, LayoutDashboard, MessageCircle, Plus, Repeat2, Search, ShieldCheck, ShoppingBag, Sparkles, Sprout, Store, Users, BedDouble, X } from "lucide-react";

type Section = "Overview" | "Marketplace" | "Businesses" | "AI Studio" | "Auctions" | "Messages";
type Listing = { title: string; category: string; price: string; location: string; emoji: string; description: string };

const listings: Listing[] = [
  { title: "Toyota Hilux 2.8 GD-6", category: "Vehicles", price: "US$28,500", location: "Harare, Zimbabwe", emoji: "🛻", description: "Well maintained · 2021 model" },
  { title: "Fresh farm tomatoes", category: "Agriculture", price: "US$4 / crate", location: "Darwendale, Zimbabwe", emoji: "🍅", description: "Farm fresh · Bulk orders welcome" },
  { title: "Commercial office space", category: "Property", price: "US$650 / month", location: "Avondale, Harare", emoji: "🏢", description: "Central location · Secure parking" },
  { title: "Professional camera kit", category: "Electronics", price: "US$1,200", location: "Bulawayo, Zimbabwe", emoji: "📷", description: "Creator bundle · Excellent condition" },
  { title: "Poultry starter pack", category: "Agriculture", price: "US$85", location: "Chitungwiza, Zimbabwe", emoji: "🐓", description: "Feeders, drinkers and starter supplies" },
  { title: "Creative brand package", category: "Services", price: "From US$150", location: "Harare, Zimbabwe", emoji: "🎨", description: "Brand identity · Design · Marketing" },
  { title: "Beginner skateboard", category: "Sports & Outdoors", price: "US$35", location: "Harare, Zimbabwe", emoji: "🛹", description: "Good starter board · Protective gear recommended" },
];

const categories = ["All", "Sports & Outdoors", "Vehicles", "Property", "Agriculture", "Electronics", "Services"];
const navItems: { label: Section; icon: typeof LayoutDashboard }[] = [
  { label: "Overview", icon: LayoutDashboard }, { label: "Marketplace", icon: ShoppingBag },
  { label: "Businesses", icon: Building2 }, { label: "AI Studio", icon: Sparkles },
  { label: "Auctions", icon: Gavel }, { label: "Messages", icon: MessageCircle },
];

export default function Home() {
  const [section, setSection] = useState<Section>("Overview");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [sortBy, setSortBy] = useState("recommended");
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "signup">("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [notice, setNotice] = useState("");
  const [saved, setSaved] = useState<string[]>([]);

  const filteredListings = useMemo(() => {
    const matches = listings.filter(item =>
      (category === "All" || item.category === category) &&
      (item.title + " " + item.description + " " + item.location + " " + item.category).toLowerCase().includes(query.toLowerCase())
    );
    if (sortBy === "name") matches.sort((a,b) => a.title.localeCompare(b.title));
    if (sortBy === "category") matches.sort((a,b) => a.category.localeCompare(b.category));
    return matches;
  }, [category, query, sortBy]);

  async function handleAuth() {
    setNotice("");
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) {
      setNotice("Demo preview: add your Supabase URL and publishable key to .env.local to activate secure account registration and sign-in.");
      return;
    }
    try {
      const { createClient } = await import("@supabase/supabase-js");
      const supabase = createClient(url, key);
      const result = authMode === "signup"
        ? await supabase.auth.signUp({ email, password })
        : await supabase.auth.signInWithPassword({ email, password });
      if (result.error) throw result.error;
      setNotice(authMode === "signup" ? "Account created. Check your email if confirmation is enabled." : "You are signed in.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Something went wrong. Please try again.");
    }
  }

  function goTo(next: Section) {
    setSection(next);
    if (next === "Marketplace") setCategory("All");
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="iDris home">
          <span className="brand-mark">i</span><span>iDris<small>AFRICA CONNECTED</small></span>
        </a>
        <nav className="top-links"><a href="#marketplace" onClick={() => goTo("Marketplace")}>Explore</a><a href="#business" onClick={() => goTo("Businesses")}>For business</a><a href="#ai" onClick={() => goTo("AI Studio")}>iDris AI</a><a href="/learn">Learn</a></nav>
        <div className="top-actions">
          <button className="btn btn-outline" onClick={() => { setAuthMode("login"); setAuthOpen(true); }}>Log in</button>
          <button className="btn btn-primary" onClick={() => { setAuthMode("signup"); setAuthOpen(true); }}>Get started <ArrowUpRight size={14} style={{display:"inline",verticalAlign:"middle"}} /></button>
          <span className="avatar">iD</span>
        </div>
      </header>

      <section className="hero">
        <div className="hero-content">
          <div className="eyebrow">One platform. A continent of possibilities.</div>
          <h1>Find what you need.<br/>Share what you have.</h1>
          <p>Shop, sell, swap, discover places and connect with people across Africa. One friendly place to get things moving.</p>
          <form className="hero-search" onSubmit={(event) => { event.preventDefault(); goTo("Marketplace"); }}>
            <Search size={18} color="#8a7c82" style={{alignSelf:"center",marginLeft:9}} />
            <input aria-label="Search iDris" placeholder="Try “10 crates of eggs near me” or “skateboard”" value={query} onChange={e => setQuery(e.target.value)} />
            <button className="btn btn-primary" type="submit">Explore iDris</button>
          </form>
        </div>
      </section>

      <main className="main-wrap">
        <aside className="sidebar">
          <div className="side-label">Workspace</div>
          <nav className="side-nav">
            {navItems.map(({label, icon: Icon}) => <button key={label} className={section === label ? "active" : ""} onClick={() => goTo(label)}><Icon size={17}/>{label}</button>)}
          </nav>
          <div className="side-label" style={{marginTop:28}}>Your account</div>
          <nav className="side-nav">
            <button onClick={() => { setAuthMode("signup"); setAuthOpen(true); }}><Users size={17}/>Create account</button>
            <button onClick={() => setNotice("Help centre is coming soon.")}><CircleHelp size={17}/>Help centre</button>
          </nav>
          <div style={{marginTop:34,padding:15,borderRadius:13,background:"#f5edf0"}}>
            <div style={{fontSize:11,fontWeight:800,color:"#701b3c",marginBottom:7}}>BUILT FOR AFRICA</div>
            <div style={{fontSize:11,color:"#786a70",lineHeight:1.6}}>Local discovery. Regional connections. Global ambition.</div>
          </div>
        </aside>

        <section className="content">
          {section === "Overview" && <>
            <div className="section-head"><div><h2>Welcome to iDris</h2><p>A simple place to discover, trade and connect.</p></div><button className="btn btn-primary" onClick={() => {setAuthMode("signup");setAuthOpen(true);}}><Plus size={14} style={{display:"inline",verticalAlign:"middle"}}/> Join iDris</button></div>
            <div className="trade-actions" aria-label="Ways to trade">
              <button onClick={() => goTo("Marketplace")}><ShoppingBag/><span><b>Buy</b><small>Find something</small></span></button>
              <button onClick={() => {setAuthMode("signup");setAuthOpen(true);}}><Plus/><span><b>Sell</b><small>List what you have</small></span></button>
              <button onClick={() => goTo("Marketplace")}><Repeat2/><span><b>Swap</b><small>Trade or top up</small></span></button>
              <button onClick={() => goTo("Auctions")}><Gavel/><span><b>Bid</b><small>Join an auction</small></span></button>
            </div>
            <div className="discovery-section"><div className="section-head"><div><h2>Explore iDris</h2><p>Start with what you are interested in.</p></div></div>
              <div className="discovery-grid">
                <button onClick={() => goTo("Marketplace")}><span className="discovery-icon"><ShoppingBag/></span><b>Products</b><small>Everyday finds and bulk goods</small></button>
                <button onClick={() => goTo("Businesses")}><span className="discovery-icon"><Building2/></span><b>Businesses</b><small>People and companies</small></button>
                <button onClick={() => goTo("Marketplace")}><span className="discovery-icon"><Sprout/></span><b>Farming</b><small>Produce, livestock and supplies</small></button>
                <button onClick={() => setNotice("Events discovery is on the iDris roadmap.")}><span className="discovery-icon"><CalendarDays/></span><b>Events</b><small>Things happening nearby</small></button>
                <button onClick={() => setNotice("Accommodation discovery is on the iDris roadmap.")}><span className="discovery-icon"><BedDouble/></span><b>Places to stay</b><small>B&Bs, lodges and rentals</small></button>
                <button onClick={() => goTo("AI Studio")}><span className="discovery-icon"><Sparkles/></span><b>Services</b><small>Skills and local help</small></button>
              </div>
            </div>
            <div className="grid-two">
              <div className="panel"><h3 className="panel-title">Discover what you can do</h3>
                <div className="activity"><div className="activity-icon"><Store size={17}/></div><div><strong>Discover the marketplace</strong><span>Products and services from across Africa</span></div><button className="btn btn-light" onClick={() => goTo("Marketplace")}>Explore</button></div>
                <div className="activity"><div className="activity-icon"><Building2 size={17}/></div><div><strong>Grow your business</strong><span>Give your brand a place to be discovered</span></div><button className="btn btn-light" onClick={() => goTo("Businesses")}>Explore</button></div>
                <div className="activity"><div className="activity-icon"><Sparkles size={17}/></div><div><strong>Create with iDris AI</strong><span>Marketing tools built for ambitious brands</span></div><button className="btn btn-light" onClick={() => goTo("AI Studio")}>Explore</button></div>
              </div>
              <div className="panel"><h3 className="panel-title">Quick actions</h3><div className="quick-grid">
                <button className="quick-action" onClick={() => goTo("Marketplace")}><ShoppingBag size={19} color="#701b3c"/><b>Browse products</b><span>Find what you need</span></button>
                <button className="quick-action" onClick={() => goTo("Businesses")}><BriefcaseBusiness size={19} color="#701b3c"/><b>Find a business</b><span>Connect locally</span></button>
                <button className="quick-action" onClick={() => goTo("AI Studio")}><Camera size={19} color="#701b3c"/><b>Create content</b><span>Make your brand stand out</span></button>
                <button className="quick-action" onClick={() => {setAuthMode("signup");setAuthOpen(true);}}><Plus size={19} color="#701b3c"/><b>Join iDris</b><span>Start your journey</span></button>
              </div></div>
            </div>
            <div className="section-head" style={{marginTop:12}}><div><h2>Featured discoveries</h2><p>A preview of what&apos;s possible on iDris.</p></div><button className="btn btn-light" onClick={() => goTo("Marketplace")}>View marketplace <ChevronRight size={14} style={{display:"inline",verticalAlign:"middle"}}/></button></div>
            <div className="listing-grid">{listings.slice(0,3).map(item => <ListingCard key={item.title} item={item} saved={saved.includes(item.title)} onSave={() => setSaved(old => old.includes(item.title) ? old.filter(x=>x!==item.title) : [...old,item.title])}/>)}</div>
          </>}

          {section === "Marketplace" && <>
            <div className="section-head"><div><h2>Marketplace</h2><p>Find what you need from people and businesses.</p></div><a className="btn btn-primary" href="/sell"><Plus size={14} style={{display:"inline",verticalAlign:"middle"}}/> Sell on iDris</a></div>
            <div className="market-toolbar"><input aria-label="Search marketplace" placeholder="Try “skateboard”, “tomatoes” or “camera”..." value={query} onChange={e=>setQuery(e.target.value)}/><button className="btn btn-light" type="button" aria-label="Search"><Search size={15}/></button></div>
            <div className="market-controls"><div className="chips">{categories.map(item=><button key={item} className={"chip "+(category===item?"selected":"")} onClick={()=>setCategory(item)}>{item}</button>)}</div><label className="sort-control">Sort <select value={sortBy} onChange={e=>setSortBy(e.target.value)}><option value="recommended">Recommended</option><option value="name">Name A–Z</option><option value="category">Category</option></select></label></div>
            <div className="preview-note">Preview marketplace — these are sample listings, not live offers. Confirm details and seller identity before arranging a purchase.</div>
            <div className="listing-grid">{filteredListings.length ? filteredListings.map(item=><ListingCard key={item.title} item={item} saved={saved.includes(item.title)} onSave={()=>setSaved(old=>old.includes(item.title)?old.filter(x=>x!==item.title):[...old,item.title])}/>) : <div className="empty-state">No matches yet. Try another word or explore a different category.</div>}</div>
            <p className="market-safety">Buying for someone under 18? A parent or trusted guardian should help with payments, seller contact and collection.</p>
          </>}

          {section === "Businesses" && <ModulePage icon={<Building2 size={23}/>} title="Business directory" description="A home for African businesses to be discovered, trusted and connected." items={[["Create a business profile","Showcase your company, services and contact details."],["Reach new customers","Help people discover your business by category and location."],["Build your reputation","Create a trusted presence and grow your audience."]]} action="Register your business" onAction={()=>{setAuthMode("signup");setAuthOpen(true);}}/>}

          {section === "AI Studio" && <ModulePage icon={<Sparkles size={23}/>} title="iDris AI Studio" description="Your creative and marketing workspace — built to help African businesses move faster." items={[["Social media content","Generate campaign ideas, captions and content calendars."],["Advert and poster creation","Turn a brief into creative directions for your next campaign."],["Video concepts and scripts","Develop short-form video ideas, hooks and scripts."]]} action="Get early access" onAction={()=>{setAuthMode("signup");setAuthOpen(true);}}/>}

          {section === "Auctions" && <ModulePage icon={<Gavel size={23}/>} title="iDris Auctions" description="A future-ready space for transparent bidding and exciting finds." items={[["Discover live auctions","Explore listings and follow items that interest you."],["Place bids with confidence","A clear bidding journey with account verification."],["Stay in the loop","Get updates when bids change or auctions close."]]} action="Join the waitlist" onAction={()=>{setAuthMode("signup");setAuthOpen(true);}}/>}

          {section === "Messages" && <ModulePage icon={<MessageCircle size={23}/>} title="Messages" description="Keep conversations with sellers, customers and business partners in one place." items={[["Buyer and seller conversations","Ask questions and discuss listings."],["Business enquiries","Connect directly with registered businesses."],["Opportunity connections","Build relationships across the iDris network."]]} action="Create your account" onAction={()=>{setAuthMode("signup");setAuthOpen(true);}}/>}
        </section>
      </main>

      <footer className="footer">© 2026 iDris. Africa Connected. Opportunities Unlocked. <span style={{margin:"0 8px"}}>·</span> Built with ambition in Africa. <a href="/learn" style={{color:"#701b3c",fontWeight:700,marginLeft:10}}>Learning hub</a></footer>

      {authOpen && <div className="modal-backdrop" onClick={()=>setAuthOpen(false)}><div className="modal" onClick={e=>e.stopPropagation()}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:17}}><div className="brand"><span className="brand-mark">i</span><span>iDris<small>AFRICA CONNECTED</small></span></div><button className="btn btn-light" onClick={()=>setAuthOpen(false)} aria-label="Close"><X size={17}/></button></div>
        <h2>{authMode==="signup"?"Join the iDris community":"Welcome back"}</h2><p>{authMode==="signup"?"Create your account and start connecting with opportunities across Africa.":"Sign in to continue to your iDris workspace."}</p>
        <input type="email" placeholder="Email address" value={email} onChange={e=>setEmail(e.target.value)}/>
        <input type="password" placeholder="Password (at least 6 characters)" value={password} onChange={e=>setPassword(e.target.value)}/>
        <button className="btn btn-primary" onClick={handleAuth} disabled={!email || password.length<6}>{authMode==="signup"?"Create account":"Log in"}</button>
        {notice && <div className="notice">{notice}</div>}
        <p style={{marginTop:17,marginBottom:0,textAlign:"center"}}>{authMode==="signup"?"Already have an account?":"New to iDris?"} <button style={{border:0,background:"none",color:"#701b3c",fontWeight:800}} onClick={()=>{setAuthMode(authMode==="signup"?"login":"signup");setNotice("");}}>{authMode==="signup"?"Log in":"Create an account"}</button></p>
      </div></div>}
    </div>
  );
}

function ListingCard({item,saved,onSave}:{item:Listing;saved:boolean;onSave:()=>void}) {
  return <article className="listing-card"><div className="listing-art">{item.emoji}</div><div className="listing-body"><div className="listing-tag">{item.category}</div><h3>{item.title}</h3><p>{item.description}</p><div className="listing-foot"><span>{item.price}</span><span>{item.location}</span></div><button onClick={onSave} style={{border:0,background:"transparent",padding:"12px 0 0",fontSize:10,color:saved?"#701b3c":"#887c82",fontWeight:700}}><Heart size={13} fill={saved?"#701b3c":"none"} style={{display:"inline",verticalAlign:"middle",marginRight:5}}/>{saved?"Saved":"Save listing"}</button></div></article>;
}

function ModulePage({icon,title,description,items,action,onAction}:{icon:React.ReactNode;title:string;description:string;items:[string,string][];action:string;onAction:()=>void}) {
  return <><div className="section-head"><div><h2>{title}</h2><p>{description}</p></div></div><div className="panel" style={{padding:26,marginBottom:17}}><div className="feature-symbol">{icon}</div><h2 style={{fontFamily:"Manrope",fontSize:25,margin:"17px 0 8px"}}>{title}</h2><p style={{fontSize:13,color:"#81777b",lineHeight:1.7,maxWidth:620,margin:"0 0 20px"}}>{description}</p><button className="btn btn-primary" onClick={onAction}>{action} <ArrowUpRight size={14} style={{display:"inline",verticalAlign:"middle"}}/></button></div><div className="feature-grid">{items.map(([heading,body])=><div className="feature-card" key={heading}><div className="feature-symbol"><ShieldCheck size={20}/></div><h3>{heading}</h3><p>{body}</p></div>)}</div></>;
}
