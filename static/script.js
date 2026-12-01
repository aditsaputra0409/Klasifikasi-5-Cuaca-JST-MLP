const idKelas = {
    "Panas": "panas",
    "Cerah": "cerah",
    "Gerimis": "gerimis",
    "Mendung": "mendung",
    "Hujan Lebat": "hujan-lebat"
};

// Rekomendasi aktivitas berdasarkan kelas cuaca
const rekomendasiCuaca = {
    "Cerah": {
        judul: "Cuaca Cerah ☀️",
        isi: "Kamu dapat mempertimbangkan aktivitas luar ruangan seperti berjalan santai, bersepeda, atau menikmati waktu di taman. Tetap perhatikan kondisi cuaca aktual."
    },
    "Panas": {
        judul: "Cuaca Panas 🌤️",
        isi: "Pilih aktivitas di tempat teduh, minum air yang cukup, dan hindari aktivitas berat terlalu lama di bawah matahari."
    },
    "Mendung": {
        judul: "Cuaca Mendung ☁️",
        isi: "Kamu dapat melakukan aktivitas ringan seperti berjalan santai, membaca di luar ruangan, atau menikmati suasana sekitar."
    },
    "Gerimis": {
        judul: "Cuaca Gerimis 🌧️",
        isi: "Pertimbangkan aktivitas di dalam ruangan. Jika hendak bepergian, siapkan payung dan perhatikan kondisi jalan."
    },
    "Hujan Lebat": {
        judul: "Hujan Lebat ⛈️",
        isi: "Sebaiknya pertimbangkan aktivitas di dalam ruangan dan perhatikan kondisi jalan serta lingkungan apabila hendak bepergian."
    }
};


// Fungsi klasifikasi cuaca
async function prediksiCuaca() {
    const suhu = document.getElementById("suhu").value;
    const kelembapan = document.getElementById("kelembapan").value;
    const angin = document.getElementById("angin").value;

    // Memeriksa input
    if (suhu === "" || kelembapan === "" || angin === "") {
        document.getElementById("judul-saran").innerText =
            "Input belum lengkap.";

        document.getElementById("isi-saran").innerText =
            "Mohon isi suhu, kelembapan, dan kecepatan angin terlebih dahulu.";
        return;
    }

    if (!Number.isFinite(Number(suhu)) ||
        !Number.isFinite(Number(kelembapan)) ||
        !Number.isFinite(Number(angin)) ||
        Number(kelembapan) < 0 || Number(kelembapan) > 100 ||
        Number(suhu) < -100 || Number(suhu) > 100 ||
        Number(angin) < 0) {

        document.getElementById("judul-saran").innerText =
            "Input tidak valid.";

        document.getElementById("isi-saran").innerText =
            "Periksa kembali nilai suhu, kelembapan, dan kecepatan angin.";
        return;
    }

    const tombol = document.getElementById("tombolPrediksi");

    tombol.innerText = "Memproses...";
    tombol.disabled = true;

    try {
        // Mengirim input ke Flask
        const response = await fetch("/predict", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                suhu: Number(suhu),
                kelembapan: Number(kelembapan),
                angin: Number(angin)
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Prediksi gagal.");
        }

        let kelasTerbesar = "";
        let nilaiTerbesar = -1;

        // Menampilkan probabilitas setiap kelas
        for (const kelas in data.semua_probabilitas) {
            const id = idKelas[kelas];

            if (!id) continue;

            const nilai = Number(data.semua_probabilitas[kelas]);

            document.getElementById(`prob-${id}`).innerText =
                nilai + "%";

            document.getElementById(`bar-${id}`).style.width =
                nilai + "%";

            // Menentukan kelas dengan output tertinggi
            if (nilai > nilaiTerbesar) {
                nilaiTerbesar = nilai;
                kelasTerbesar = kelas;
            }
        }

        // Highlight kelas tertinggi
        document.querySelectorAll(".weather-card").forEach(card => {
            card.classList.remove("selected");
        });

        if (kelasTerbesar) {
            const id = idKelas[kelasTerbesar];

            document.querySelector(`.${id}`).classList.add("selected");
        }

        // Menampilkan informasi hasil klasifikasi
        document.getElementById("judul-saran").innerText =
            "Kondisi cuaca: " + data.kondisi;

        document.getElementById("isi-saran").innerText =
            "Kelas dengan output model tertinggi sebesar " +
            data.probabilitas + "%. " +
            "Hasil ini merupakan klasifikasi berdasarkan input yang diberikan.";

        // Menampilkan rekomendasi aktivitas
        tampilkanRekomendasi(kelasTerbesar);

        // Menampilkan grafik
        tampilkanGrafik(data.semua_probabilitas);

        // Menyimpan riwayat
        simpanRiwayat({
            suhu: Number(suhu),
            kelembapan: Number(kelembapan),
            angin: Number(angin),
            kondisi: data.kondisi,
            probabilitas: data.probabilitas,
            semua_probabilitas: data.semua_probabilitas
        });

    } catch (error) {
        document.getElementById("judul-saran").innerText =
            "Prediksi tidak berhasil.";

        document.getElementById("isi-saran").innerText =
            error.message;

        console.error(error);

    } finally {
        tombol.innerText = "Uji Hasilnya";
        tombol.disabled = false;
    }
}


// Menampilkan rekomendasi aktivitas
function tampilkanRekomendasi(kelas) {
    const area = document.getElementById("rekomendasi-aktivitas");
    const rekomendasi = rekomendasiCuaca[kelas];

    if (!rekomendasi) {
        area.innerText = "Rekomendasi belum tersedia.";
        return;
    }

    area.innerHTML = "";

    const judul = document.createElement("h3");
    judul.textContent = rekomendasi.judul;

    const isi = document.createElement("p");
    isi.textContent = rekomendasi.isi;

    area.appendChild(judul);
    area.appendChild(isi);
}


// Menampilkan grafik probabilitas
function tampilkanGrafik(probabilitas) {
    const area = document.getElementById("grafik-probabilitas");

    area.innerHTML = "";

    for (const kelas in probabilitas) {
        const nilai = Number(probabilitas[kelas]);
        const id = idKelas[kelas];

        if (!id) continue;

        const item = document.createElement("div");
        item.className = "chart-item";

        const label = document.createElement("div");
        label.className = "chart-label";

        const nama = document.createElement("span");
        nama.textContent = kelas;

        const angka = document.createElement("span");
        angka.textContent = nilai + "%";

        label.appendChild(nama);
        label.appendChild(angka);

        const track = document.createElement("div");
        track.className = "chart-track";

        const fill = document.createElement("div");
        fill.className = "chart-fill";
        fill.style.width = nilai + "%";

        track.appendChild(fill);
        item.appendChild(label);
        item.appendChild(track);

        area.appendChild(item);
    }
}


// Menyimpan riwayat klasifikasi
function simpanRiwayat(data) {
    let riwayat = JSON.parse(localStorage.getItem("riwayatCuaca")) || [];

    data.waktu = new Date().toLocaleString("id-ID");

    riwayat.unshift(data);

    // Membatasi riwayat maksimal 20 data
    riwayat = riwayat.slice(0, 20);

    localStorage.setItem("riwayatCuaca", JSON.stringify(riwayat));

    tampilkanRiwayat();
}


// Menampilkan riwayat klasifikasi
function tampilkanRiwayat() {
    const area = document.getElementById("daftar-riwayat");
    const riwayat = JSON.parse(localStorage.getItem("riwayatCuaca")) || [];

    area.innerHTML = "";

    if (riwayat.length === 0) {
        const pesan = document.createElement("p");
        pesan.className = "history-empty";
        pesan.textContent = "Belum ada riwayat klasifikasi.";

        area.appendChild(pesan);
        return;
    }

    riwayat.forEach((data, index) => {
        const kartu = document.createElement("div");
        kartu.className = "history-item";

        const judul = document.createElement("h3");
        judul.textContent = data.kondisi;

        const waktu = document.createElement("p");
        waktu.className = "history-time";
        waktu.textContent = data.waktu;

        const detail = document.createElement("p");
        detail.textContent =
            "Suhu: " + data.suhu + "°C | " +
            "Kelembapan: " + data.kelembapan + "% | " +
            "Angin: " + data.angin;

        const hasil = document.createElement("p");
        hasil.textContent =
            "Output kelas tertinggi: " + data.probabilitas + "%";

        const tombol = document.createElement("button");
        tombol.className = "history-delete";
        tombol.textContent = "Hapus";

        tombol.onclick = function () {
            hapusSatuRiwayat(index);
        };

        kartu.appendChild(judul);
        kartu.appendChild(waktu);
        kartu.appendChild(detail);
        kartu.appendChild(hasil);
        kartu.appendChild(tombol);

        area.appendChild(kartu);
    });
}


// Menghapus satu riwayat
function hapusSatuRiwayat(index) {
    let riwayat = JSON.parse(localStorage.getItem("riwayatCuaca")) || [];

    riwayat.splice(index, 1);

    localStorage.setItem("riwayatCuaca", JSON.stringify(riwayat));

    tampilkanRiwayat();
}


// Menghapus seluruh riwayat
function hapusRiwayat() {
    localStorage.removeItem("riwayatCuaca");

    tampilkanRiwayat();
}


// Fungsi tombol Batal
function resetFormCuaca() {
    document.getElementById("suhu").value = "";
    document.getElementById("kelembapan").value = "";
    document.getElementById("angin").value = "";

    const kelas = [
        "panas",
        "cerah",
        "gerimis",
        "mendung",
        "hujan-lebat"
    ];

    kelas.forEach(id => {
        document.getElementById(`prob-${id}`).innerText = "0%";
        document.getElementById(`bar-${id}`).style.width = "0%";
    });

    // Menghapus highlight
    document.querySelectorAll(".weather-card").forEach(card => {
        card.classList.remove("selected");
    });

    // Mengembalikan informasi awal
    document.getElementById("judul-saran").innerText =
        "Nikmati langit hari ini.";

    document.getElementById("isi-saran").innerText =
        "Masukkan data cuaca untuk mendapatkan hasil klasifikasi.";

    // Mengembalikan rekomendasi
    document.getElementById("rekomendasi-aktivitas").innerHTML =
        "<p>Rekomendasi akan muncul setelah klasifikasi dilakukan.</p>";

    // Mengembalikan grafik
    document.getElementById("grafik-probabilitas").innerHTML =
        '<p class="chart-empty">Grafik akan tampil setelah klasifikasi dilakukan.</p>';
}


// Menampilkan riwayat ketika halaman dibuka
document.addEventListener("DOMContentLoaded", function () {
    tampilkanRiwayat();
});
