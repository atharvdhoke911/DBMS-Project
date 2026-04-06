const Toast = (() => {
  let el;
  function ensure(){
    if(el) return el;
    el = document.createElement('div');
    el.setAttribute('role','status');
    el.style.position='fixed'; el.style.bottom='20px'; el.style.right='20px';
    el.style.maxWidth='320px'; el.style.zIndex='9999'; el.style.display='grid'; el.style.gap='8px';
    document.body.appendChild(el); return el;
  }
  function show(message, type='success'){
    const host=ensure(); const item=document.createElement('div');
    item.textContent=message; item.style.padding='10px 14px'; item.style.borderRadius='10px'; item.style.boxShadow='0 8px 24px rgba(0,0,0,.12)'; item.style.color='#111827';
    item.style.background = type==='error' ? '#fecaca' : '#bbf7d0';
    host.appendChild(item); setTimeout(()=>item.remove(), 3000);
  }
  return { show };
})();

async function fetchJSON(url, options){
  try {
    const res = await fetch(url, { headers: { 'Content-Type': 'application/json' }, credentials:'same-origin', ...options });
    if(!res.ok){
      let message = 'Request failed';
      try { const j = await res.json(); message = j.error || JSON.stringify(j); } catch { try { message = await res.text(); } catch {} }
      throw new Error(message || 'Request failed');
    }
    const ct = res.headers.get('content-type')||'';
    return ct.includes('application/json') ? await res.json() : {};
  } catch (error) {
    console.error('API request failed:', error);
    Toast.show('Failed to fetch data: ' + error.message, 'error');
    return null;
  }
}

function setLoading(el, isLoading){
  if(!el) return;
  el.disabled = !!isLoading;
  if(isLoading){
    el._oldText = el.textContent;
    el.innerHTML = '<span class="spinner" aria-hidden="true"></span> Processing...';
  } else {
    el.textContent = el._oldText || 'Submit';
  }
}

// Rooms list + prefill booking
async function loadRooms(){
  const container = document.querySelector('#roomsList');
  if(!container) return;
  container.innerHTML = '<div class="center" style="padding:20px"><span class="spinner" aria-label="Loading"></span></div>';
  let rooms = [];
  try { rooms = await fetchJSON('/api/rooms'); } catch {}
  if(!rooms || rooms.length === 0){
    rooms = [
      { id: 101, name: 'Single Room', description: 'Perfect for solo travelers seeking comfort.', capacity: 1, price_per_night: 3000, images:[{image_url:'/images/room-single.jpg', alt_text:'Single Room'}], amenities:['Free WiFi','Breakfast included'] },
      { id: 102, name: 'Double Room', description: 'Ideal for couples with a scenic view.', capacity: 2, price_per_night: 5000, images:[{image_url:'/images/room-double.jpg', alt_text:'Double Room'}], amenities:['WiFi','Breakfast','Ocean View'] },
      { id: 103, name: 'Family Room', description: 'Spacious room for families with modern amenities.', capacity: 4, price_per_night: 8000, images:[{image_url:'/images/room-family.jpg', alt_text:'Family Room'}], amenities:['WiFi','Breakfast','Pool Access','TV'] },
      { id: 104, name: 'Suite', description: 'A premium suite with luxury inclusions.', capacity: 3, price_per_night: 15000, images:[{image_url:'/images/room-suite.jpg', alt_text:'Suite'}], amenities:['King-size bed','Private Balcony','Spa Access','Dining Service','Luxury Interiors'] }
    ];
  }
  const isHome = /(index\.html)?$/.test(location.pathname);
  const list = isHome ? rooms.slice(0,3) : rooms;
  container.innerHTML = list.map(r=>{
    const img = (r.images?.[0]?.image_url) || (/single/i.test(r.name)?'/images/room-single.jpg': /double/i.test(r.name)?'/images/room-double.jpg': /family/i.test(r.name)?'/images/room-family.jpg': /suite/i.test(r.name)?'/images/room-suite.jpg':'/images/room1.svg');
    const alt = (r.images?.[0]?.alt_text) || r.name;
    const amenitiesHtml = r.amenities?.length ? `<ul>${r.amenities.map(a=>`<li>${a}</li>`).join('')}</ul>` : '';
    return `
    <div class="card fade-in">
      <img src="${img}" alt="${alt}">
      <h3>${r.name}</h3>
      <p>${r.description||''}</p>
      <p><strong>₹${r.price_per_night}</strong> / night • Sleeps ${r.capacity}</p>
      ${amenitiesHtml}
      <a class="btn" href="/booking.html?roomId=${r.id}">Book now</a>
    </div>`;
  }).join('');
}

// Reviews list + form
async function loadReviews(){
  const container = document.querySelector('#reviewsList');
  if(container){
    container.innerHTML = '<div class="center" style="padding:20px"><span class="spinner" aria-label="Loading"></span></div>';
    const reviews = await fetchJSON('/api/reviews');
    container.innerHTML = reviews.map(r=>`
      <div class="card">
        <h3>${r.customer_name}</h3>
        <p>Rating: ${'★'.repeat(r.rating)}${'☆'.repeat(5-r.rating)}</p>
        <p>${r.comment||''}</p>
      </div>
    `).join('');
  }

  const form = document.querySelector('#reviewForm');
  if(form){
    form.addEventListener('submit', async (e)=>{
      e.preventDefault();
      const submit = form.querySelector('button[type="submit"]');
      try{
        const data = Object.fromEntries(new FormData(form).entries());
        const rating = Number(data.rating);
        if(!data.customerName || rating<1 || rating>5){ Toast.show('Please provide name and rating 1-5','error'); return; }
        setLoading(submit,true);
        
        // Use fetch directly with proper headers to ensure data is sent correctly
        const response = await fetch('/api/reviews', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify({
            customerName: data.customerName,
            rating: rating,
            comment: data.comment || ''
          })
        });
        
        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(errorText || 'Failed to submit review');
        }
        
        form.reset(); 
        Toast.show('Review submitted successfully'); 
        await loadReviews();
      }catch(err){ 
        console.error('Review submission error:', err);
        Toast.show('Failed to submit review: ' + err.message, 'error'); 
      }
      finally{ setLoading(submit,false); }
    });
  }
}

// Events list + admin add form
async function loadEvents(){
  const container = document.querySelector('#eventsList');
  if(container){
    container.innerHTML = '<div class="center" style="padding:20px"><span class="spinner" aria-label="Loading"></span></div>';
    let events = [];
    try{ events = await fetchJSON('/api/events'); } catch {}
    if(!events || events.length===0){
      events = [
        { title:'Wine Tasting Night', description:'Explore local wines with our sommelier.', event_date:'2025-10-20', image_url:'/images/event-wine.jpg' },
        { title:'Diwali Gala Dinner', description:'Celebrate with a grand feast and performances.', event_date:'2025-11-07', image_url:'/images/event-diwali.jpg' },
        { title:'Christmas Celebration', description:'Festive dinner and live music.', event_date:'2025-12-24', image_url:'/images/event-christmas.jpg' }
      ];
    }
    container.innerHTML = events.map(e=>`
      <div class="card">
        <img src="${e.image_url||'/images/event1.svg'}" alt="${e.title}">
        <h3>${e.title}</h3>
        <p>${e.description||''}</p>
        <p>${new Date(e.event_date).toDateString()}</p>
      </div>
    `).join('');
  }

  const form = document.querySelector('#eventForm');
  if(form){
    form.addEventListener('submit', async (e)=>{
      e.preventDefault();
      const submit = form.querySelector('button[type="submit"]');
      try{
        const data = Object.fromEntries(new FormData(form).entries());
        if(!data.title || !data.eventDate){ Toast.show('Title and date required','error'); return; }
        setLoading(submit,true);
        await fetchJSON('/api/events',{method:'POST', body:JSON.stringify({ title:data.title, description:data.description||'', eventDate:data.eventDate, imageUrl:data.imageUrl||'' })});
        form.reset(); Toast.show('Event added'); await loadEvents();
      }catch(err){ Toast.show('Failed to add event','error'); }
      finally{ setLoading(submit,false); }
    });
  }
}

// Offers list + add form
async function loadOffers(){
  const container = document.querySelector('#offersList');
  if(container){
    container.innerHTML = '<div class="center" style="padding:20px"><span class="spinner" aria-label="Loading"></span></div>';
    let offers = [];
    try{ offers = await fetchJSON('/api/offers'); } catch {}
    if(!offers || offers.length===0){
      offers = [
        { title:'Stay 3 Nights, Pay for 2', description:'Make the most of your stay this month.', valid_from:'2025-09-01', valid_to:'2025-10-30', image_url:'/images/offer-stay3pay2.jpg', discount_percent:33 },
        { title:'25% Off Suites in November', description:'Experience luxury for less.', valid_from:'2025-11-01', valid_to:'2025-11-30', image_url:'/images/offer-suites.jpg', discount_percent:25 },
        { title:'Family Package – Kids Stay Free', description:'Fun for the whole family.', valid_from:'2025-12-01', valid_to:'2025-12-31', image_url:'/images/offer-family.jpg', discount_percent:20 }
      ];
    }
    container.innerHTML = offers.map(o=>`
      <div class="card">
        <img src="${o.image_url||'/images/offer1.svg'}" alt="${o.title}">
        <h3>${o.title}</h3>
        <p>${o.description||''}</p>
        <p>Save ${o.discount_percent||''}${o.discount_percent?'%':''} • ${o.valid_from?new Date(o.valid_from).toDateString():''} ${o.valid_to?(' - '+new Date(o.valid_to).toDateString()):''}</p>
      </div>
    `).join('');
  }

  const form = document.querySelector('#offerForm');
  if(form){
    form.addEventListener('submit', async (e)=>{
      e.preventDefault();
      const submit = form.querySelector('button[type="submit"]');
      try{
        const data = Object.fromEntries(new FormData(form).entries());
        const discount = Number(data.discountPercent);
        if(!data.title || isNaN(discount)){ Toast.show('Title and discount required','error'); return; }
        setLoading(submit,true);
        await fetchJSON('/api/offers',{method:'POST', body:JSON.stringify({ title:data.title, description:data.description||'', discountPercent:discount, validFrom:data.validFrom, validTo:data.validTo, imageUrl:data.imageUrl||'' })});
        form.reset(); Toast.show('Offer added'); await loadOffers();
      }catch(err){ Toast.show('Failed to add offer','error'); }
      finally{ setLoading(submit,false); }
    });
  }
}

// Booking form + rooms dropdown
async function handleBookingForm(){
  const form = document.querySelector('#bookingForm');
  if(!form) return;
  const select = form.querySelector('[name="roomId"]');
  const params = new URLSearchParams(location.search);
  let rooms = [];
  try{ rooms = await fetchJSON('/api/rooms'); } catch {}
  // Always populate with real rooms; keep a placeholder if the first option is a placeholder
  const first = select.options?.[0];
  const keepPlaceholder = first && (first.value === '' || first.value === 'default');
  const placeholderHTML = keepPlaceholder ? `<option value="${first.value}">${first.textContent}</option>` : '';
  select.innerHTML = placeholderHTML + rooms.map(r=>`<option value="${r.id}">${r.name} - $${r.price_per_night}/night</option>`).join('');
  const pre = params.get('roomId'); if(pre) select.value = String(pre);

  form.addEventListener('submit', async (e)=>{
    e.preventDefault();
    const submit = form.querySelector('button[type="submit"]');
    try{
      const data = Object.fromEntries(new FormData(form).entries());
      const guests = Number(data.guests||1);
      if(!data.customerName || !data.customerEmail){ Toast.show('Name and email required','error'); return; }
      if(!data.checkIn || !data.checkOut){ Toast.show('Dates required','error'); return; }
      if(!data.roomId || data.roomId === 'default'){ Toast.show('Please select a room','error'); return; }
      setLoading(submit,true);
      // Support both numeric IDs and accidental text values by mapping from loaded rooms
      let roomIdNum = Number(data.roomId);
      if(Number.isNaN(roomIdNum) && rooms && rooms.length){
        const wanted = String(data.roomId).toLowerCase().replace(/[^a-z]/g,' ').trim();
        const tokens = wanted.split(/\s+/);
        let match = rooms.find(r => r.name.toLowerCase() === wanted);
        if(!match) match = rooms.find(r => tokens.some(t => t && r.name.toLowerCase().includes(t)));
        if(match) roomIdNum = match.id;
      }
      const payload = { roomId: roomIdNum, checkIn:data.checkIn, checkOut:data.checkOut, guests, customerName:data.customerName, customerEmail:data.customerEmail, paymentMethod:data.paymentMethod };
      const booking = await fetchJSON('/api/bookings', { method:'POST', body: JSON.stringify(payload) });
      Toast.show('Booking created');
      const confirmEl = document.querySelector('#bookingConfirm');
      if(confirmEl) confirmEl.textContent = `Booking #${booking.id} created. Total: $${booking.totalPrice}`;
      form.reset();
    }catch(err){ Toast.show('Booking failed','error'); }
    finally{ setLoading(submit,false); }
  });
}

document.addEventListener('DOMContentLoaded', ()=>{
  loadRooms();
  loadReviews();
  loadEvents();
  loadOffers();
  handleBookingForm();
  handleContactForm();
  initHeroBooking();
  initBookingTotals();
  const y = document.getElementById('year'); if(y) y.textContent = new Date().getFullYear();
});

// Contact form handler
function handleContactForm() {
  const contactForm = document.getElementById('contactForm');
  
  if (contactForm) {
    contactForm.addEventListener('submit', async function(e) {
      e.preventDefault();
      
      const submitBtn = this.querySelector('button[type="submit"]');
      const nameInput = this.elements.name;
      const emailInput = this.elements.email;
      const messageInput = this.elements.message;
      
      if (!nameInput || !emailInput || !messageInput) {
        Toast.show('Please fill all required fields', 'error');
        return;
      }
      
      try {
        setLoading(submitBtn, true);
        
        // Send data to the server using fetch directly with proper headers
        const response = await fetch('/api/contacts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify({
            name: nameInput.value,
            email: emailInput.value,
            message: messageInput.value
          })
        });
        
        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(errorText || 'Failed to send message');
        }
        
        Toast.show('Message sent successfully!', 'success');
        contactForm.reset();
      } catch(err) {
        console.error('Contact form submission error:', err);
        Toast.show('Failed to send message: ' + err.message, 'error');
      } finally {
        setLoading(submitBtn, false);
      }
    });
  }
}

// Hero booking widget (index.html) without inline scripts
function initHeroBooking(){
  const form = document.getElementById('heroBooking');
  if(!form) return;
  const sel = document.getElementById('hb-room');
  (async ()=>{
    try{
      const rooms = await fetchJSON('/api/rooms');
      if(sel) sel.innerHTML = rooms.map(r=>`<option value="${r.id}">${r.name}</option>`).join('');
    }catch{}
  })();
  form.addEventListener('submit', (e)=>{
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form).entries());
    const url = new URL(location.origin + '/booking.html');
    if(data.checkIn) url.searchParams.set('checkIn', data.checkIn);
    if(data.checkOut) url.searchParams.set('checkOut', data.checkOut);
    if(data.guests) url.searchParams.set('guests', data.guests);
    if(data.roomId) url.searchParams.set('roomId', data.roomId);
    location.href = url.toString();
  });
}

// Booking total calculator (booking.html) without inline scripts
function initBookingTotals(){
  const form = document.getElementById('bookingForm');
  const totalEl = document.getElementById('bookingTotal');
  if(!form || !totalEl) return;
  const select = form.querySelector('[name="roomId"]');
  const checkIn = document.getElementById('checkIn');
  const checkOut = document.getElementById('checkOut');
  const params = new URLSearchParams(location.search);
  if(params.get('checkIn')) checkIn.value = params.get('checkIn');
  if(params.get('checkOut')) checkOut.value = params.get('checkOut');
  if(params.get('guests')) form.querySelector('[name="guests"]').value = params.get('guests');
  if(params.get('roomId')) select.value = params.get('roomId');
  function nights(){const d1=new Date(checkIn.value), d2=new Date(checkOut.value); return (d2-d1)/(1000*60*60*24);}    
  async function updateTotal(){
    try{
      const roomId = Number(select.value);
      if(!roomId || !checkIn.value || !checkOut.value) { totalEl.textContent = '$0.00'; return; }
      const room = await fetchJSON('/api/rooms/'+roomId);
      const n = Math.max(0, Math.round(nights()));
      const total = n * Number(room.price_per_night);
      totalEl.textContent = `$${total.toFixed(2)}`;
    }catch{ totalEl.textContent = '$0.00'; }
  }
  ['change','input'].forEach(evt=>{
    select.addEventListener(evt, updateTotal);
    checkIn.addEventListener(evt, updateTotal);
    checkOut.addEventListener(evt, updateTotal);
  });
  updateTotal();
}


