async function fetchJSON(url, options){
  const res = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...options });
  if(!res.ok) throw new Error('Request failed');
  return res.json();
}

async function loadRooms(){
  const container = document.querySelector('#roomsList');
  if(!container) return;
  const rooms = await fetchJSON('/api/rooms');
  container.innerHTML = rooms.map(r=>`
    <div class="card">
      <img src="${(r.images[0]?.image_url)||'/images/room1.svg'}" alt="${(r.images[0]?.alt_text)||r.name}">
      <h3>${r.name}</h3>
      <p>${r.description||''}</p>
      <p><strong>$${r.price_per_night}</strong> / night • Sleeps ${r.capacity}</p>
      <a class="btn" href="booking.html?roomId=${r.id}">Book now</a>
    </div>
  `).join('');
}

async function loadReviews(){
  const container = document.querySelector('#reviewsList');
  if(!container) return;
  const reviews = await fetchJSON('/api/reviews');
  container.innerHTML = reviews.map(r=>`
    <div class="card">
      <h3>${r.customer_name}</h3>
      <p>Rating: ${'★'.repeat(r.rating)}${'☆'.repeat(5-r.rating)}</p>
      <p>${r.comment||''}</p>
    </div>
  `).join('');
}

async function handleBookingForm(){
  const form = document.querySelector('#bookingForm');
  if(!form) return;
  const params = new URLSearchParams(location.search);
  const roomId = params.get('roomId');
  if(roomId) form.querySelector('[name="roomId"]').value = roomId;
  form.addEventListener('submit', async (e)=>{
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form).entries());
    data.guests = Number(data.guests||1);
    data.roomId = Number(data.roomId);
    try{
      const booking = await fetchJSON('/api/bookings', { method:'POST', body: JSON.stringify(data) });
      if(data.paymentMethod === 'stripe'){
        const intent = await fetchJSON('/api/payments/create-intent', { method:'POST', body: JSON.stringify({ bookingId: booking.id }) });
        alert('Stripe Payment Intent created. For demo, we simulate success.');
      }
      alert('Booking created! We will confirm availability soon.');
      location.href = '/index.html';
    }catch(err){
      alert('Booking failed: '+ err.message);
    }
  });
}

document.addEventListener('DOMContentLoaded', ()=>{
  loadRooms();
  loadReviews();
  handleBookingForm();
});


