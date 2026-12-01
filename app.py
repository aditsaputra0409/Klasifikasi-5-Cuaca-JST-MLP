
from flask import Flask, render_template, request, jsonify
from tensorflow.keras.models import load_model
import joblib
import numpy as np
import pandas as pd
import os

# Membuat aplikasi Flask
app = Flask(__name__)

# Lokasi folder proyek
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# Memuat model dan preprocessing
model = load_model(os.path.join(BASE_DIR, "model_cuaca.keras"))
scaler = joblib.load(os.path.join(BASE_DIR, "scaler.pkl"))
encoder = joblib.load(os.path.join(BASE_DIR, "encoder.pkl"))

print("Model, scaler, dan encoder berhasil dimuat!")


# Halaman utama
@app.route("/")
def home():
    return render_template("index.html")


# Proses prediksi cuaca
@app.route("/predict", methods=["POST"])
def predict():
    try:
        data = request.get_json()

        # Mengambil input
        suhu = float(data["suhu"])
        kelembapan = float(data["kelembapan"])
        angin = float(data["angin"])

        # Memeriksa input
        nilai = [suhu, kelembapan, angin]

        if not np.all(np.isfinite(nilai)):
            return jsonify({
                "error": "Input harus berupa angka yang valid."
            }), 400

        if not -100 <= suhu <= 100:
            return jsonify({
                "error": "Suhu harus antara -100 sampai 100°C."
            }), 400

        if not 0 <= kelembapan <= 100:
            return jsonify({
                "error": "Kelembapan harus antara 0 sampai 100%."
            }), 400

        if angin < 0:
            return jsonify({
                "error": "Kecepatan angin tidak boleh negatif."
            }), 400

        # Menyiapkan data sesuai fitur training
        data_baru = pd.DataFrame(
            [[suhu, kelembapan, angin]],
            columns=["Temp3pm", "Humidity3pm", "WindSpeed3pm"]
        )

        # Normalisasi data
        data_scaled = scaler.transform(data_baru)

        # Prediksi
        hasil = model.predict(data_scaled, verbose=0)

        indeks = np.argmax(hasil[0])
        kondisi = encoder.inverse_transform([indeks])[0]
        probabilitas = float(hasil[0][indeks]) * 100

        # Probabilitas setiap kelas
        semua_probabilitas = {
            kelas: round(float(nilai) * 100, 2)
            for kelas, nilai in zip(encoder.classes_, hasil[0])
        }

        return jsonify({
            "kondisi": kondisi,
            "probabilitas": round(probabilitas, 2),
            "semua_probabilitas": semua_probabilitas
        })

    except (ValueError, TypeError, KeyError):
        return jsonify({
            "error": "Pastikan input sudah diisi dengan angka yang benar."
        }), 400

    except Exception as e:
        print("Terjadi kesalahan:", e)
        return jsonify({
            "error": "Terjadi kesalahan saat melakukan prediksi."
        }), 500


# Menjalankan server Flask
if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
