(() => {
  const SUPABASE_URL = "https://lvjdaizpaqjnchjvrsni.supabase.co";
  const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_fnag8tkEEClWTLVR7fL1sQ_3_rbAzEc";
  const sb = window.supabase?.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
  const app = document.getElementById("app");
  const toast = document.getElementById("toast");
  const money = value => new Intl.NumberFormat("en-GB",{style:"currency",currency:"GBP"}).format(Number(value||0));
  const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const showToast = message => { toast.textContent=message; toast.classList.add("show"); setTimeout(()=>toast.classList.remove("show"),3600); };
  const durationOptions = [
    {value:"1day",label:"1 day",price:20,detail:"24 hours of cover"},
    {value:"7days",label:"7 days",price:100,detail:"One week of cover"}
  ];
  const state = {vehicle:{registration:"",make:"",model:"",year:"",colour:"",fuel_type:""},quote:null};
  document.getElementById("year").textContent = new Date().getFullYear();
  document.getElementById("mobile-menu").addEventListener("click",()=>document.getElementById("main-nav").classList.toggle("open"));
  document.querySelectorAll(".main-nav a").forEach(a=>a.addEventListener("click",()=>document.getElementById("main-nav").classList.remove("open")));

  function pageShell(title,subtitle,content){
    app.innerHTML = '<section class="page-shell"><div class="page-wrap"><div class="page-title"><p class="eyebrow">TEMP COVER INSURANCE</p><h1>'+title+'</h1><p>'+subtitle+'</p></div>'+content+'</div></section>';
  }
  function renderQuote(prefill=""){
    pageShell("Get a temporary car insurance quote","Tell us a little about you and the vehicle to get started.",`
      <form id="quote-form" class="panel">
        <h2>1. Your vehicle</h2>
        <div class="field full"><label for="registration">Vehicle registration</label><div class="reg-row"><input id="registration" name="registration" value="${escapeHtml(prefill||state.vehicle.registration)}" placeholder="AB12 CDE" maxlength="8" required><button class="button button-orange" id="lookup-button" type="button">Find vehicle</button></div><div id="lookup-status" class="inline-status">We'll try to fill in the vehicle details automatically. You can edit them if needed.</div></div>
        <div class="form-grid" style="margin-top:18px">
          <div class="field"><label for="make">Make</label><input id="make" name="make" value="${escapeHtml(state.vehicle.make)}" required></div>
          <div class="field"><label for="model">Model</label><input id="model" name="model" value="${escapeHtml(state.vehicle.model)}" required></div>
          <div class="field"><label for="year">Year</label><input id="year" name="year" type="number" min="1900" max="2100" value="${escapeHtml(state.vehicle.year)}" required></div>
          <div class="field"><label for="colour">Colour</label><input id="colour" name="colour" value="${escapeHtml(state.vehicle.colour)}" required></div>
          <div class="field"><label for="fuel_type">Fuel type</label><select id="fuel_type" name="fuel_type"><option value="">Select fuel type</option>${["Petrol","Diesel","Electric","Hybrid","Other"].map(v=>'<option '+(state.vehicle.fuel_type===v?'selected':'')+'>'+v+'</option>').join("")}</select></div>
          <div class="field"><label for="vehicle_value">Vehicle value (£)</label><input id="vehicle_value" name="vehicle_value" type="number" min="0" placeholder="Optional"></div>
        </div>
        <div class="divider"></div>
        <h2>2. Your details</h2>
        <div class="form-grid">
          <div class="field"><label for="first_name">First name</label><input id="first_name" name="first_name" autocomplete="given-name" required></div>
          <div class="field"><label for="last_name">Last name</label><input id="last_name" name="last_name" autocomplete="family-name" required></div>
          <div class="field"><label for="date_of_birth">Date of birth</label><input id="date_of_birth" name="date_of_birth" type="date" required></div>
          <div class="field"><label for="email">Email address</label><input id="email" name="email" type="email" autocomplete="email" required></div>
          <div class="field"><label for="phone">Phone number</label><input id="phone" name="phone" type="tel" autocomplete="tel" required></div>
          <div class="field"><label for="occupation">Occupation</label><input id="occupation" name="occupation" required></div>
          <div class="field full"><label for="address">Full address and postcode</label><input id="address" name="address" autocomplete="street-address" required></div>
          <div class="field"><label for="driving_licence">Driving licence number</label><input id="driving_licence" name="driving_licence" required></div>
          <div class="field"><label for="ncb_years">No claims bonus (years)</label><select id="ncb_years" name="ncb_years"><option value="0">0 years</option>${Array.from({length:20},(_,i)=>'<option value="'+(i+1)+'">'+(i+1)+' '+((i+1)===1?'year':'years')+'</option>').join("")}</select></div>
        </div>
        <div class="divider"></div>
        <h2>3. Choose your cover duration</h2>
        <p class="muted">Select the duration you need. All displayed prices are examples from your previous Temp Cover pricing and must be confirmed before live sales.</p>
        <div class="cover-options">${durationOptions.map((o,i)=>'<label class="cover-option '+(i===0?'selected':'')+'"><input type="radio" name="cover_type" value="'+o.value+'" '+(i===0?'checked':'')+'><span><strong>'+o.label+'</strong><small>'+o.detail+'</small></span><span class="price">'+money(o.price)+'</span></label>').join("")}</div>
        <div class="notice">Please check all information carefully. Cover is subject to eligibility, insurer acceptance and the policy terms.</div>
        <div class="form-actions"><button class="button button-orange" id="continue-checkout" type="submit">Continue to secure payment <span>→</span></button></div>
        <div id="quote-status" class="inline-status" role="status"></div>
      </form>`);
    const form=document.getElementById("quote-form");
    const reg=document.getElementById("registration");
    document.getElementById("lookup-button").addEventListener("click",async()=>{
      const status=document.getElementById("lookup-status");
      const button=document.getElementById("lookup-button");
      const registration=reg.value.toUpperCase().replace(/\s/g,"");
      if(!registration){status.textContent="Enter a registration number first.";status.className="inline-status error";return;}
      if(!sb){status.textContent="Supabase is not available. Please enter the vehicle details manually.";status.className="inline-status error";return;}
      button.disabled=true;button.textContent="Looking up…";status.textContent="Checking DVLA vehicle details…";status.className="inline-status";
      try{
        const {data,error}=await sb.functions.invoke("dvla-vehicle-lookup",{body:{registrationNumber:registration}});
        if(error) throw error;
        if(data?.error) throw new Error(data.error);
        document.getElementById("make").value=data.make||"";
        document.getElementById("year").value=data.year||"";
        document.getElementById("colour").value=data.colour||"";
        const fuelMap={"PETROL":"Petrol","DIESEL":"Diesel","ELECTRIC":"Electric","HYBRID":"Hybrid"};
        const fuel=(data.fuelType||"").toUpperCase();
        document.getElementById("fuel_type").value=fuelMap[fuel]||"Other";
        status.textContent="Vehicle details found. Please enter the model and check all details.";status.className="inline-status success";
      }catch(error){status.textContent=(error.message||"Lookup unavailable. Please enter the vehicle details manually.")+" You can continue manually.";status.className="inline-status error";}
      finally{button.disabled=false;button.textContent="Find vehicle";}
    });
    document.querySelectorAll('input[name="cover_type"]').forEach(input=>input.addEventListener("change",()=>document.querySelectorAll(".cover-option").forEach(card=>card.classList.toggle("selected",card.querySelector("input").checked))));
    form.addEventListener("submit",submitQuote);
  }
  async function submitQuote(event){
    event.preventDefault();
    if(!sb){showToast("Supabase connection is not configured.");return;}
    const form=event.currentTarget;const button=document.getElementById("continue-checkout");const status=document.getElementById("quote-status");
    const data=Object.fromEntries(new FormData(form).entries());
    const selected=durationOptions.find(x=>x.value===data.cover_type);
    if(!selected){status.textContent="Choose a cover duration.";status.className="inline-status error";return;}
    const year=Number(data.year);if(!Number.isInteger(year)||year<1900||year>2100){status.textContent="Enter a valid vehicle year.";status.className="inline-status error";return;}
    button.disabled=true;button.textContent="Saving your quote…";status.textContent="";
    const reference="TCQ-"+crypto.randomUUID().replace(/-/g,"").slice(0,12).toUpperCase();
    const quote={
      reference,first_name:data.first_name.trim(),last_name:data.last_name.trim(),date_of_birth:data.date_of_birth,
      email:data.email.trim().toLowerCase(),phone:data.phone.trim(),occupation:data.occupation.trim(),address:data.address.trim(),
      driving_licence:data.driving_licence.trim(),registration:data.registration.toUpperCase().replace(/\s/g,""),
      make:data.make.trim(),model:data.model.trim(),year,colour:data.colour.trim(),fuel_type:data.fuel_type||null,
      vehicle_value:data.vehicle_value?Number(data.vehicle_value):null,cover_type:data.cover_type,estimated_price:selected.price,
      status:"Pending",payment_status:"Pending",ncb_years:Number(data.ncb_years||0)
    };
    try{
      const {error:insertError}=await sb.from("quotes").insert(quote);
      if(insertError)throw insertError;
      button.textContent="Opening secure payment…";
      const {data:checkout,error:checkoutError}=await sb.functions.invoke("create-checkout",{body:{amount:selected.price,quoteRef:reference,email:quote.email}});
      if(checkoutError)throw checkoutError;
      if(!checkout?.url)throw new Error(checkout?.error||"Secure checkout did not return a payment link.");
      sessionStorage.setItem("tempcover_quote_reference",reference);
      window.location.href=checkout.url;
    }catch(error){console.error(error);status.textContent=error.message||"We couldn't continue to payment. Please try again.";status.className="inline-status error";button.disabled=false;button.innerHTML='Continue to secure payment <span>→</span>';}
  }
  async function renderLogin(){
    pageShell("Welcome back","Sign in to view your Temp Cover account.",`
      <div class="panel auth-card"><form id="login-form"><div class="field"><label for="login-email">Email address</label><input id="login-email" name="email" type="email" autocomplete="email" required></div><div class="field"><label for="login-password">Password</label><input id="login-password" name="password" type="password" autocomplete="current-password" required></div><button class="button button-orange" type="submit">Sign in</button><div id="auth-status" class="inline-status"></div></form><p class="auth-switch"><a href="#forgot">Forgot your password?</a></p></div>`);
    document.getElementById("login-form").addEventListener("submit",async e=>{
      e.preventDefault();const btn=e.currentTarget.querySelector("button");const status=document.getElementById("auth-status");btn.disabled=true;btn.textContent="Signing in…";
      try{const values=Object.fromEntries(new FormData(e.currentTarget));const {error}=await sb.auth.signInWithPassword({email:values.email,password:values.password});if(error)throw error;location.hash="#dashboard";}
      catch(error){status.textContent=error.message||"Sign in failed.";status.className="inline-status error";btn.disabled=false;btn.textContent="Sign in";}
    });
  }
  async function renderForgot(){
    pageShell("Reset your password","We'll send a secure password reset link to your email address.",`
      <div class="panel auth-card"><form id="forgot-form"><div class="field"><label for="reset-email">Email address</label><input id="reset-email" name="email" type="email" required></div><button class="button button-orange">Send reset link</button><div id="auth-status" class="inline-status"></div></form><p class="auth-switch"><a href="#login">Back to sign in</a></p></div>`);
    document.getElementById("forgot-form").addEventListener("submit",async e=>{e.preventDefault();const email=new FormData(e.currentTarget).get("email");const status=document.getElementById("auth-status");try{const {error}=await sb.auth.resetPasswordForEmail(email,{redirectTo:location.origin+location.pathname+"#reset-password"});if(error)throw error;status.textContent="If the address is registered, a reset link has been sent.";status.className="inline-status success";}catch(err){status.textContent=err.message;status.className="inline-status error";}});
  }
  async function renderDashboard(){
    if(!sb){renderLogin();return;}
    const {data:{user},error}=await sb.auth.getUser();
    if(error||!user){location.hash="#login";return;}
    pageShell("Your account","Manage your Temp Cover policies and personal details.",'<div class="dashboard-grid"><aside class="panel dash-menu"><a class="active" href="#dashboard">My policies</a><a href="#profile">My details</a><a href="#" id="logout-link">Sign out</a></aside><div class="panel dash-content" id="dash-content"><h2>My policies</h2><div class="empty-state">Loading your policies…</div></div></div>');
    document.getElementById("logout-link").addEventListener("click",async e=>{e.preventDefault();await sb.auth.signOut();location.hash="#home";});
    const content=document.getElementById("dash-content");
    const [{data:profile},{data:policies,error:policyError},{data:notifications}]=await Promise.all([
      sb.from("profiles").select("full_name,email,phone,address").eq("id",user.id).maybeSingle(),
      sb.from("policies").select("id,policy_number,registration,make,model,year,colour,status,start_time,expiry_time,cover_type,price,certificate_url").eq("user_id",user.id).order("created_at",{ascending:false}),
      sb.from("customer_notifications").select("id,title,message,created_at,is_read").eq("user_id",user.id).order("created_at",{ascending:false}).limit(5)
    ]);
    const active=(policies||[]).filter(p=>String(p.status||"").toUpperCase()==="ACTIVE"&&(!p.expiry_time||new Date(p.expiry_time)>new Date()));
    content.innerHTML='<h2>Hello, '+escapeHtml(profile?.full_name||user.email)+'</h2><p class="muted">Here are your policy details.</p>'+
      (policyError?'<div class="notice">We could not load your policies: '+escapeHtml(policyError.message)+'</div>':active.length?active.map(p=>'<article class="policy-card"><div class="policy-top"><div><strong>Temporary car insurance</strong><div class="policy-number">Policy '+escapeHtml(p.policy_number||"Pending")+'</div></div><span class="policy-status">ACTIVE</span></div><div class="plate">'+escapeHtml(p.registration||"")+'</div><p><strong>'+escapeHtml([p.make,p.model,p.year].filter(Boolean).join(" "))+'</strong></p><div class="policy-meta"><span>Starts: '+(p.start_time?new Date(p.start_time).toLocaleString("en-GB"):"—")+'</span><span>Expires: '+(p.expiry_time?new Date(p.expiry_time).toLocaleString("en-GB"):"—")+'</span><span>Paid: '+money(p.price)+'</span></div>'+(p.certificate_url?'<p><a class="text-link" target="_blank" rel="noopener" href="'+escapeHtml(p.certificate_url)+'">View certificate →</a></p>':'')+'</article>').join(""):'<div class="empty-state"><strong>No active policies found</strong>Your policies will appear here once a purchase has been confirmed.</div>')+
      '<h2 style="margin-top:28px">Recent notifications</h2>'+((notifications||[]).length?(notifications||[]).map(n=>'<div class="notice"><strong>'+escapeHtml(n.title)+'</strong><br>'+escapeHtml(n.message)+'</div>').join(""):'<p class="muted">You have no notifications.</p>');
  }
  async function renderProfile(){
    if(!sb){renderLogin();return;}const {data:{user}}=await sb.auth.getUser();if(!user){location.hash="#login";return;}
    const {data:profile}=await sb.from("profiles").select("full_name,email,phone,address,driving_licence,occupation,date_of_birth").eq("id",user.id).maybeSingle();
    pageShell("My details","Your personal information held in your Temp Cover account.",'<div class="panel auth-card"><h2>Personal details</h2>'+Object.entries({"Full name":profile?.full_name,"Email":profile?.email,"Phone":profile?.phone,"Address":profile?.address,"Driving licence":profile?.driving_licence,"Occupation":profile?.occupation,"Date of birth":profile?.date_of_birth}).map(([k,v])=>'<div class="field"><label>'+k+'</label><div class="read-only">'+escapeHtml(v||"Not provided")+'</div></div>').join("")+'<a class="button button-outline" href="#dashboard">Back to account</a></div>');
  }
  async function renderPasswordReset(){
    pageShell("Set a new password","Choose a new password for your Temp Cover account.",'<div class="panel auth-card"><form id="new-password-form"><div class="field"><label for="new-password">New password</label><input id="new-password" type="password" minlength="8" required></div><button class="button button-orange">Update password</button><div id="auth-status" class="inline-status"></div></form></div>');
    document.getElementById("new-password-form").addEventListener("submit",async e=>{e.preventDefault();const password=document.getElementById("new-password").value;const status=document.getElementById("auth-status");const {error}=await sb.auth.updateUser({password});if(error){status.textContent=error.message;status.className="inline-status error";}else{status.textContent="Your password has been updated. You can now sign in.";status.className="inline-status success";}});
  }
  function route(){
    const hash=location.hash||"#home";document.getElementById("main-nav").classList.remove("open");
    if(hash==="#quote"){renderQuote();window.scrollTo(0,0);}
    else if(hash.startsWith("#quote/")){renderQuote(decodeURIComponent(hash.slice(7)));window.scrollTo(0,0);}
    else if(hash==="#login"){renderLogin();window.scrollTo(0,0);}
    else if(hash==="#forgot"){renderForgot();window.scrollTo(0,0);}
    else if(hash==="#dashboard"){renderDashboard();window.scrollTo(0,0);}
    else if(hash==="#profile"){renderProfile();window.scrollTo(0,0);}
    else if(hash==="#reset-password"){renderPasswordReset();window.scrollTo(0,0);}
    else {document.getElementById("app").innerHTML=document.querySelector("#home")?.outerHTML||document.getElementById("app").innerHTML;window.scrollTo(0,0);}
  }
  document.getElementById("quick-quote").addEventListener("submit",e=>{e.preventDefault();const reg=document.getElementById("hero-registration").value.toUpperCase().trim();location.hash="#quote/"+encodeURIComponent(reg);});
  window.addEventListener("hashchange",route);
  if(location.hash && location.hash!=="#home")route();
  if(!sb)console.warn("Supabase client failed to load.");
})();