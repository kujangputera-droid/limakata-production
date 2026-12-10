// Kalkulator harga Lima Kata Production. Hanya berjalan di halaman harga (ada #calc-form).
(function(){
  var form=document.getElementById('calc-form'); if(!form) return;
  var kota=document.getElementById('calc-kota'), rincian=document.getElementById('rincian'),
      totalEl=document.getElementById('total-akhir'), gensetHarga=document.getElementById('genset-harga'),
      waBtn=document.getElementById('wa-calc'), waTeks=document.getElementById('wa-calc-teks');
  var transport={
    led:{label:'LED',biaya:{'Jakarta':0,'Bekasi':360000,'Depok':360000,'Bintaro':360000,'Tangerang':360000,'Bogor':360000,'Serang':480000,'Karawang':480000}},
    proyektor:{label:'Proyektor',biaya:{'Jakarta':0,'Bintaro':130000,'Tangerang':130000,'BSD':130000,'Bekasi':130000,'Bogor':260000,'Sentul':260000,'Karawang':260000}},
    tv:{label:'TV',biaya:{'Jakarta':260000,'Bekasi':390000,'Tangerang':390000,'Bintaro':390000,'Cikarang':390000,'Depok':390000,'Bogor':520000,'Sentul':520000,'Serang':520000}}
  };
  function rupiah(n){return 'Rp'+n.toLocaleString('id-ID');}
  function baris(nama,nilai,kelas){var li=document.createElement('li'),a=document.createElement('span'),b=document.createElement('span');
    a.className='nama';a.textContent=nama;b.className='nilai'+(kelas?' '+kelas:'');b.textContent=nilai;
    li.appendChild(a);li.appendChild(b);return li;}
  function update(){
    var items=[].slice.call(form.querySelectorAll('.calc-item:checked'));
    var ledItems=items.filter(function(el){return el.dataset.kat==='led';});
    var besar=ledItems.some(function(el){return el.dataset.paket>='D';});
    var total=0, garis=[];
    rincian.innerHTML='';
    if(items.length===0) rincian.appendChild(baris('Belum ada barang dichecklist','—'));
    items.forEach(function(el){var h=parseInt(el.dataset.harga,10);total+=h;
      rincian.appendChild(baris(el.dataset.nama,rupiah(h)));garis.push('- '+el.dataset.nama+': '+rupiah(h));});
    ['led','proyektor','tv'].forEach(function(kat){
      if(!items.some(function(el){return el.dataset.kat===kat;}))return;
      var t=transport[kat],nama='Biaya setting & transport '+t.label+' ('+kota.value+')';
      if(Object.prototype.hasOwnProperty.call(t.biaya,kota.value)){
        var biaya=t.biaya[kota.value];total+=biaya;
        rincian.appendChild(baris(nama,biaya===0?'Rp0 — Include, tidak ada biaya setting & transport':rupiah(biaya),biaya===0?'gratis':''));
        garis.push('- '+nama+': '+rupiah(biaya));
      }else{
        rincian.appendChild(baris(nama,'tanya WhatsApp — belum masuk total','gratis'));
        garis.push('- '+nama+': tanya WhatsApp — belum masuk total');
      }});
    if(ledItems.length>0){
      var level=form.querySelector('input[name="level"]:checked');
      if(level&&level.value==='tinggi'){var bl=besar?2400000:1800000;total+=bl;
        rincian.appendChild(baris('Level tinggi 1,5m / 2m',rupiah(bl)));garis.push('- Level tinggi 1,5m / 2m: '+rupiah(bl));}
      else{rincian.appendChild(baris('Level 50cm / 80cm / 1m','FREE','gratis'));garis.push('- Level 50cm / 80cm / 1m: FREE');}
    }
    var hargaGenset=besar?3600000:3000000; gensetHarga.textContent=rupiah(hargaGenset);
    [].slice.call(form.querySelectorAll('.calc-optional:checked')).forEach(function(el){
      var h=el.id==='calc-genset'?hargaGenset:parseInt(el.dataset.harga,10);total+=h;
      rincian.appendChild(baris(el.dataset.nama,h===0?'FREE':rupiah(h),h===0?'gratis':''));
      garis.push('- '+el.dataset.nama+': '+(h===0?'FREE':rupiah(h)));});
    totalEl.textContent=rupiah(total);
    if(items.length===0){
      waBtn.removeAttribute('href');waBtn.classList.add('disabled');waBtn.setAttribute('aria-disabled','true');
      waTeks.textContent='Pilih barang dulu';
    }else{
      var teks='Halo Lima Kata Production, saya mau tanya sewa untuk acara saya.\n'
        +'Kota tempat pasang: '+kota.value+'\n'
        +'Rincian dari kalkulator harga:\n'+garis.join('\n')+'\n'
        +'Total akhir kalkulator: '+rupiah(total)+'\n'
        +'Mohon info ketersediaan dan penawaran rincinya. Terima kasih.';
      waBtn.href='https://wa.me/6282260605301?text='+encodeURIComponent(teks);
      waBtn.classList.remove('disabled');waBtn.removeAttribute('aria-disabled');
      waTeks.textContent='Kirim Hasil ke WhatsApp';
    }
  }
  form.addEventListener('input',update);form.addEventListener('change',update);
  form.addEventListener('submit',function(e){e.preventDefault();});
  update();
})();
