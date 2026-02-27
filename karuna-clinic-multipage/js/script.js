
(function($){
  'use strict';

  // Preselect doctor from query param on appointment page
  $(function(){
    const params = new URLSearchParams(window.location.search);
    const doc = params.get('doctor');
    if (doc && $('#doctor').length){
      $('#doctor').val(doc);
    }
  });

  // Simple validators
  function validEmail(v){ return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(String(v).toLowerCase()); }
  function validPhone(v){ const d = String(v).replace(/[^0-9]/g,''); return d.length>=7 && d.length<=15; }
  function makeReceiptNo(){
    const d=new Date(); const pad=n=>String(n).padStart(2,'0');
    return `KC-${d.getFullYear()}${pad(d.getMonth()+1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
  }

  // Appointment form
  $('#appointmentForm').on('submit', function(e){
    e.preventDefault();
    const $f=$(this);
    let ok=true;
    const get = id=>$('#'+id);
    const fullName=get('fullName'), email=get('email'), phone=get('phone'),
          doctor=get('doctor'), service=get('service'), date=get('date'), time=get('time'), message=get('message');

    // Bootstrap validation states
    function inv($el, cond){ $el.toggleClass('is-invalid', !cond).toggleClass('is-valid', !!cond); if(!cond) ok=false; }

    inv(fullName, !!fullName.val().trim());
    inv(email, validEmail(email.val()));
    inv(phone, validPhone(phone.val()));
    inv(doctor, !!doctor.val());
    inv(service, !!service.val());
    inv(date, !!date.val());
    inv(time, !!time.val());

    if(!ok) return;

    const payload = {
      receiptNo: makeReceiptNo(),
      fullName: fullName.val().trim(),
      email: email.val().trim(),
      phone: phone.val().trim(),
      doctor: doctor.val(),
      service: service.val(),
      date: date.val(),
      time: time.val(),
      message: message.val().trim(),
      createdAt: new Date().toISOString()
    };
    try{
      const prev = JSON.parse(localStorage.getItem('kc_appointments')||'[]');
      prev.push(payload);
      localStorage.setItem('kc_appointments', JSON.stringify(prev));
    }catch(err){ /* ignore storage errors */ }

    // Fill receipt modal
    $('#rNo').text(payload.receiptNo);
    $('#rIssued').text(new Date(payload.createdAt).toLocaleString());
    $('#rName').text(payload.fullName||'—');
    $('#rEmail').text(payload.email||'—');
    $('#rPhone').text(payload.phone||'—');
    $('#rDoctor').text(payload.doctor||'—');
    $('#rService').text(payload.service||'—');
    $('#rDateTime').text(`${payload.date} ${payload.time}`.trim());
    $('#rMessage').text(payload.message||'—');

    const modal = new bootstrap.Modal(document.getElementById('receiptModal'));
    modal.show();
    $f[0].reset();
    $f.find('.is-valid').removeClass('is-valid');
  });

  // Print
  $('#btnPrintReceipt').on('click', function(){ window.print(); });

  // Contact form simple validation
  $('#contactForm').on('submit', function(e){
    e.preventDefault();
    let ok=true; const $f=$(this);
    const name=$('#cname'), email=$('#cemail'), msg=$('#cmsg');
    function inv($el, cond){ $el.toggleClass('is-invalid', !cond).toggleClass('is-valid', !!cond); if(!cond) ok=false; }
    inv(name, !!name.val().trim());
    inv(email, validEmail(email.val()));
    inv(msg, !!msg.val().trim());
    if(!ok) return;
    // Fake success feedback
    $f.after('<div class="alert alert-success mt-3" role="alert">Thanks! Your message has been sent.</div>');
    $f[0].reset();
    $f.find('.is-valid').removeClass('is-valid');
  });

})(jQuery);
