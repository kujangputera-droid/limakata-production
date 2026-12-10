// Kalkulator harga Lima Kata Production. Hanya berjalan di halaman harga (ada #calc-form).
(function(){
  var form=document.getElementById('calc-form'); if(!form) return;
  var kota=document.getElementById('calc-kota'), rincian=document.getElementById('rincian'),
      totalEl=document.getElementById('total-akhir'), gensetHarga=document.getElementById('genset-harga'),
      waBtn=document.getElementById('wa-calc'), waTeks=document.getElementById('wa-calc-teks');
  // Transport mengikuti tabel Global persis per kategori (Masdan 10 Des 2026
  // 14:07 WIB: "ikuti saja global", pemetaan kota terdekat dibatalkan).
  // Pilihan kota mengikuti kategori aktif; lintas kategori = gabungan kota
  // kategori terpilih, kategori yang kotanya tidak ada di tabelnya tampil
  // tanya WhatsApp untuk kategori itu saja.
  var transport={
    led:{label:'LED',biaya:{'Jakarta':0,'Bekasi':360000,'Depok':360000,'Bintaro':360000,'Tangerang':360000,'Bogor':360000,'Serang':480000,'Karawang':480000}},
    proyektor:{label:'Proyektor',biaya:{'Jakarta':0,'Bintaro':130000,'Tangerang':130000,'BSD':130000,'Bekasi':130000,'Bogor':260000,'Sentul':260000,'Karawang':260000}},
    tv:{label:'TV',biaya:{'Jakarta':260000,'Bekasi':390000,'Tangerang':390000,'Bintaro':390000,'Cikarang':390000,'Depok':390000,'Bogor':520000,'Sentul':520000,'Serang':520000}}
  };
  var urutanKota=['Jakarta','Bekasi','Depok','Bintaro','Tangerang','Bogor','Sentul','Serang','Karawang','Cikarang','BSD'];
  var katAktif=null, tabAktif=null;
  // Ketentuan mengikuti tab aktif (Masdan 10 Des 2026 14:16 WIB): tab
  // Digital Signage tidak menampilkan ketentuan proyektor, dan seterusnya.
  // Blok ketentuan sumbernya di HTML; yang tidak aktif dikeluarkan dari DOM
  // supaya teks ketentuan benar-benar hanya kategori aktif. Tanpa tab aktif
  // semua blok tampil berjudul kategorinya masing-masing.
  var ketIsi=document.getElementById('ketentuan-isi'),
      ketJudul=document.getElementById('ketentuan-judul'),
      ketBlok=ketIsi?[].slice.call(ketIsi.querySelectorAll('[data-ketentuan]')):[],
      noteTangga=document.getElementById('calc-note-tangga'),
      noteKetentuan=document.getElementById('calc-note-ketentuan'),
      catatanHasil=document.getElementById('catatan-hasil');
  var ketTeks={
    led:{judul:'Ketentuan sewa LED Videotron',
      note:'Total kalkulator belum termasuk uang muka (DP) 50%. Biaya genset LED belum masuk total. Biaya itu masuk bila Anda memilih gensetnya. Rincian ketentuan LED ada di bagian Ketentuan Sewa di bawah kalkulator ini.',
      ekor:'Lama pemakaian LED kami konfirmasi waktu chat.'},
    proyektor:{judul:'Ketentuan sewa Proyektor + Layar',
      note:'Total kalkulator belum termasuk uang muka (DP) 50% dan biaya pasang sehari sebelum acara. Anda memakai paket proyektor ini 8 jam per hari. Rinciannya ada di bagian Ketentuan Sewa di bawah kalkulator ini.',
      ekor:'Anda memakai paket proyektor ini 8 jam per hari.'},
    tv:{judul:'Ketentuan sewa TV LED & Touchscreen',
      note:'Total kalkulator belum termasuk uang muka (DP) 50% dan biaya pasang TV sehari sebelum acara. Rinciannya ada di bagian Ketentuan Sewa di bawah kalkulator ini.',
      ekor:'Lama pemakaian TV kami konfirmasi waktu chat.'},
    signage:{judul:'Ketentuan sewa Digital Signage',
      note:'Total kalkulator belum termasuk uang muka (DP) 50% dan biaya pasang Digital Signage sehari sebelum acara. Rinciannya ada di bagian Ketentuan Sewa di bawah kalkulator ini.',
      ekor:'Lama pemakaian Digital Signage kami konfirmasi waktu chat.'}
  };
  var catatanAwal=catatanHasil?catatanHasil.textContent.replace(/Lama pemakaian barang kami konfirmasi waktu chat\.$/,''):'';
  function syncKetentuan(){
    var t=tabAktif?ketTeks[tabAktif]:null;
    if(ketIsi){
      ketBlok.forEach(function(b){
        var h=b.querySelector('h3'); if(h)h.hidden=!!t;
        if(!t||b.dataset.ketentuan===tabAktif)ketIsi.appendChild(b); else if(b.parentNode)b.parentNode.removeChild(b);
      });
    }
    if(ketJudul)ketJudul.textContent=t?t.judul:'Ketentuan sewa Lima Kata Production';
    if(noteTangga)noteTangga.hidden=tabAktif!=='led';
    if(noteKetentuan)noteKetentuan.textContent=t?t.note:'Total kalkulator belum termasuk uang muka (DP) 50% dan biaya pasang sehari sebelum acara. Rinciannya ada di bagian Ketentuan Sewa di bawah kalkulator ini. Ketentuan yang tampil mengikuti kategori yang Anda buka.';
    if(catatanHasil)catatanHasil.textContent=catatanAwal+(t?t.ekor:'Lama pemakaian barang kami konfirmasi waktu chat.');
  }
  function syncKota(items){
    var terpilih=[]; items.forEach(function(el){if(terpilih.indexOf(el.dataset.kat)<0)terpilih.push(el.dataset.kat);});
    var kats=terpilih.length>=2?terpilih:(katAktif?[katAktif]:(terpilih.length?terpilih:['led','proyektor','tv']));
    var kotaAda=urutanKota.filter(function(k){return kats.some(function(kat){
      return Object.prototype.hasOwnProperty.call(transport[kat].biaya,k);});});
    var sekarang=[].slice.call(kota.options).map(function(o){return o.value;}).join('|');
    if(sekarang===kotaAda.join('|'))return;
    var dipilih=kota.value; kota.innerHTML='';
    kotaAda.forEach(function(k){var o=document.createElement('option');o.value=k;o.textContent=k;kota.appendChild(o);});
    kota.value=kotaAda.indexOf(dipilih)>=0?dipilih:'Jakarta';
  }
  function rupiah(n){return 'Rp'+n.toLocaleString('id-ID');}
  function baris(nama,nilai,kelas){var li=document.createElement('li'),a=document.createElement('span'),b=document.createElement('span');
    a.className='nama';a.textContent=nama;b.className='nilai'+(kelas?' '+kelas:'');b.textContent=nilai;
    li.appendChild(a);li.appendChild(b);return li;}
  function update(){
    var items=[].slice.call(form.querySelectorAll('.calc-item:checked'));
    var ledItems=items.filter(function(el){return el.dataset.kat==='led';});
    syncKota(items);
    var besar=ledItems.some(function(el){return el.dataset.paket>='D';});
    var total=0, garis=[];
    rincian.innerHTML='';
    if(items.length===0) rincian.appendChild(baris('Belum ada barang yang dipilih','—'));
    items.forEach(function(el){var h=parseInt(el.dataset.harga,10);total+=h;
      rincian.appendChild(baris(el.dataset.nama,rupiah(h)));garis.push('- '+el.dataset.nama+': '+rupiah(h));});
    ['led','proyektor','tv'].forEach(function(kat){
      if(!items.some(function(el){return el.dataset.kat===kat;}))return;
      var t=transport[kat],label=t.label;
      if(kat==='tv'){var tabTv=items.filter(function(el){return el.dataset.kat==='tv';})
        .map(function(el){return el.dataset.tab||'tv';});
        label=tabTv.indexOf('tv')>=0&&tabTv.indexOf('signage')>=0?'TV & Digital Signage':
          (tabTv.indexOf('signage')>=0?'Digital Signage':'TV');}
      var nama='Biaya pasang & transport '+label+' ('+kota.value+')';
      if(Object.prototype.hasOwnProperty.call(t.biaya,kota.value)){
        var biaya=t.biaya[kota.value];total+=biaya;
        rincian.appendChild(baris(nama,biaya===0?'Rp0 — tidak ada biaya pasang dan transport':rupiah(biaya),biaya===0?'gratis':''));
        garis.push('- '+nama+': '+rupiah(biaya));
      }else{
        rincian.appendChild(baris(nama,'tanya lewat WhatsApp — belum masuk total','gratis'));
        garis.push('- '+nama+': tanya lewat WhatsApp — belum masuk total');
      }});
    if(ledItems.length>0){
      var level=form.querySelector('input[name="level"]:checked');
      if(level&&level.value==='tinggi'){var bl=besar?2400000:1800000;total+=bl;
        rincian.appendChild(baris('Level tinggi 1,5m / 2m',rupiah(bl)));garis.push('- Level tinggi 1,5m / 2m: '+rupiah(bl));}
      // Level gratis tidak ditulis di rincian/WhatsApp: isinya hanya barang
      // yang diceklist + optional tercentang + kota + transport + total.
    }
    var hargaGenset=besar?3600000:3000000; gensetHarga.textContent=rupiah(hargaGenset);
    [].slice.call(form.querySelectorAll('.calc-optional:checked')).forEach(function(el){
      var h=el.id==='calc-genset'?hargaGenset:parseInt(el.dataset.harga,10);total+=h;
      rincian.appendChild(baris(el.dataset.nama,h===0?'Gratis':rupiah(h),h===0?'gratis':''));
      garis.push('- '+el.dataset.nama+': '+(h===0?'Gratis':rupiah(h)));});
    totalEl.textContent=rupiah(total);
    if(typeof updateBadge==='function')updateBadge();
    if(items.length===0){
      waBtn.removeAttribute('href');waBtn.classList.add('disabled');waBtn.setAttribute('aria-disabled','true');
      waTeks.textContent='Pilih barang dulu';
    }else{
      var teks='Halo Lima Kata Production, saya mau tanya sewa untuk acara saya.\n'
        +'Kota tempat pasang: '+kota.value+'\n'
        +'Rincian dari kalkulator harga:\n'+garis.join('\n')+'\n'
        +'Total dari kalkulator: '+rupiah(total)+'\n'
        +'Tolong info barangnya tersedia atau tidak, dan penawaran rincinya. Terima kasih.';
      waBtn.href='https://wa.me/6282260605301?text='+encodeURIComponent(teks);
      waBtn.classList.remove('disabled');waBtn.removeAttribute('aria-disabled');
      waTeks.textContent='Kirim Hasil ke WhatsApp';
    }
  }
  // Tombol kategori: klik membuka panel kategori itu saja di bawah tombol,
  // klik tombol aktif lagi menutupnya (toggle). Checklist di panel lain tetap
  // tercentang dan tetap terhitung, penanda jumlah tampil di tombolnya.
  var katBtns=[].slice.call(form.querySelectorAll('.kat-btn'));
  katBtns.forEach(function(btn){
    btn.addEventListener('click',function(){
      var panel=document.getElementById(btn.dataset.panel), buka=panel.hidden;
      katBtns.forEach(function(b){document.getElementById(b.dataset.panel).hidden=true;
        b.setAttribute('aria-expanded','false');b.setAttribute('aria-pressed','false');});
      katAktif=buka?btn.dataset.kat:null;
      tabAktif=buka?btn.dataset.panel.replace('panel-',''):null;
      syncKetentuan();
      if(buka){panel.hidden=false;btn.setAttribute('aria-expanded','true');btn.setAttribute('aria-pressed','true');}
      update();
    });
  });
  function updateBadge(){
    katBtns.forEach(function(btn){
      var panel=document.getElementById(btn.dataset.panel),
          n=panel.querySelectorAll('.calc-item:checked,.calc-optional:checked').length,
          badge=btn.querySelector('.kat-badge');
      badge.hidden=n===0; badge.textContent=n;
      badge.setAttribute('aria-label',n+' terpilih');
    });
  }
  syncKetentuan();
  form.addEventListener('input',update);form.addEventListener('change',update);
  form.addEventListener('submit',function(e){e.preventDefault();});
  update();
})();
