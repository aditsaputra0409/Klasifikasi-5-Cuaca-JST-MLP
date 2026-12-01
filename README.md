# langit. – Klasifikasi Cuaca Menggunakan JST-MLP

## Deskripsi Proyek
langit. merupakan website klasifikasi kondisi cuaca yang dibuat menggunakan metode Jaringan Saraf Tiruan (JST) dengan model Multi-Layer Perceptron (MLP). Website ini digunakan untuk mengklasifikasikan kondisi cuaca berdasarkan input suhu, kelembapan, dan kecepatan angin.

Proyek ini menggunakan model yang telah dilatih menggunakan dataset WeatherAUS dan diintegrasikan ke dalam website menggunakan Flask.

## Kategori Klasifikasi
- Cerah
- Panas
- Gerimis
- Mendung
- Hujan Lebat

## Teknologi yang Digunakan
- Python
- Flask
- TensorFlow
- NumPy
- Pandas
- Scikit-learn
- HTML
- CSS
- JavaScript

## Cara Menjalankan Program

### 1. Ekstrak File
Ekstrak file ZIP proyek ke folder yang diinginkan.

### 2. Buka Folder Proyek
Buka folder proyek menggunakan Visual Studio Code, kemudian buka Terminal.

### 3. Buat Virtual Environment
Jalankan perintah berikut pada Terminal:


python -m venv .venv


### 4. Aktifkan Virtual Environment
Untuk Windows PowerShell, jalankan:


.\.venv\Scripts\Activate.ps1


Jika PowerShell menolak menjalankan script, jalankan:


Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass


Kemudian aktifkan kembali Virtual Environment.

### 5. Install Library
Jalankan perintah:

pip install -r requirements.txt


### 6. Jalankan Website
Jalankan perintah berikut:


python app.py


### 7. Buka Website
Buka browser dan akses alamat berikut:

http://127.0.0.1:5000

## File Model
- model_cuaca.keras : Model JST-MLP yang digunakan untuk klasifikasi.
- scaler.pkl : File preprocessing untuk normalisasi input.
- encoder.pkl : File encoding label klasifikasi.

## Anggota Kelompok
Kelompok 4

1. Aldi Saputra
2. Gilbert 
3. Zahra
4. Qona
5. Muhammad Yusri
