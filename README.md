# Jurus Hitung

Game fighting 3D di browser: jawab soal hitungan untuk memukul.

## Menjalankan

Buka `index.html` langsung di browser, atau jalankan server lokal:

```bash
python3 -m http.server 8123
```

Lalu buka http://localhost:8123.

## Cara main

- Soal meluncur ke kiri. Pilih satu dari 4 tombol, atau tekan angkanya di keyboard, sebelum soal lewat garis.
- Makin cepat menjawab, makin sakit pukulannya: Perfect, Great, Cool.
- Salah atau telat berarti tidak memukul dan kena balasan.
- Lima benar beruntun memunculkan soal emas untuk jurus super.
- Esc untuk jeda, M untuk mematikan suara.

## Isi kode

| File | Isi |
| --- | --- |
| `js/soal.js` | Pembuat soal dan pilihan jawaban |
| `js/game.js` | Aturan main, kamera, tampilan |
| `js/fighter.js` | Karakter, pose, animasi |
| `js/render.js` | Mesin 3D WebGL2 |
| `js/audio.js` | Musik dan efek suara |
