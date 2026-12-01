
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

    if (Number(kelembapan) < 0 || Number(kelembapan) > 100 ||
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

        // Menghubungkan nama kelas dengan elemen HTML
        const idKelas = {
            "Panas": "panas",
            "Cerah": "cerah",
            "Gerimis": "gerimis",
            "Mendung": "mendung",
            "Hujan Lebat": "hujan-lebat"
        };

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

            // Menentukan kelas dengan probabilitas tertinggi
            if (nilai > nilaiTerbesar) {
                nilaiTerbesar = nilai;
                kelasTerbesar = kelas;
            }
        }

        // Menghapus highlight card sebelumnya
        document.querySelectorAll(".weather-card").forEach(card => {
            card.classList.remove("selected");
        });

        // Memberikan highlight pada kelas tertinggi
        if (kelasTerbesar) {
            const id = idKelas[kelasTerbesar];

            document.querySelector(`.${id}`).classList.add("selected");
        }

        // Menampilkan saran berdasarkan hasil
        document.getElementById("judul-saran").innerText =
            "Kondisi cuaca: " + data.kondisi;

        document.getElementById("isi-saran").innerText =
            "Kelas dengan probabilitas tertinggi sebesar " +
            data.probabilitas + "%. " +
            "Silakan gunakan hasil klasifikasi sebagai informasi cuaca.";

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


// Fungsi tombol Batal
function resetFormCuaca() {
    document.getElementById("suhu").value = "";
    document.getElementById("kelembapan").value = "";
    document.getElementById("angin").value = "";

    // Mengembalikan probabilitas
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
}
