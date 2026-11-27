/**
 * AeroMap Intelligence - Database Architecture & PostGIS Schema
 * Arsitektur Database Spasial Standar Industri untuk Pemetaan Edu-Market Dirgantara
 */

const AERO_DB_SCHEMA = {
  summary: {
    rdbms: "PostgreSQL 16+",
    gisExtension: "PostGIS 3.4+",
    coordinateSystem: "EPSG:4326 (WGS 84 Standard GPS)",
    storageTier: "Supabase Spatial / AWS RDS PostgreSQL",
    realtimeProvider: "PostgreSQL Logical Replication + Supabase Realtime WebSocket"
  },

  tables: [
    {
      name: "dim_provinces",
      description: "Data master batas wilayah provinsi Indonesia",
      columns: [
        { name: "id", type: "VARCHAR(10) PRIMARY KEY", desc: "Kode Kemendagri (contoh: '73' untuk Sulsel)" },
        { name: "name", type: "VARCHAR(100) NOT NULL", desc: "Nama Provinsi" },
        { name: "island_region", type: "VARCHAR(50) NOT NULL", desc: "Gugus Pulau (Sulawesi, Jawa, Kalimantan, dll)" },
        { name: "geom", type: "GEOMETRY(MultiPolygon, 4326)", desc: "Batas poligon spasial wilayah" }
      ]
    },
    {
      name: "dim_regencies_spatial",
      description: "Data Kabupaten/Kota beserta agregat Dapodik & skor prediksi akurasi",
      columns: [
        { name: "id", type: "VARCHAR(10) PRIMARY KEY", desc: "Kode Wilayah BPS/Kemendagri" },
        { name: "province_id", type: "VARCHAR(10) REFERENCES dim_provinces(id)", desc: "Relasi ke Provinsi" },
        { name: "name", type: "VARCHAR(120) NOT NULL", desc: "Nama Kab/Kota (cth: 'Kota Makassar')" },
        { name: "centroid_geom", type: "GEOMETRY(Point, 4326)", desc: "Titik pusat koordinat Kab/Kota" },
        { name: "polygon_geom", type: "GEOMETRY(MultiPolygon, 4326)", desc: "Batas administrasi poligon wilayah" },
        { name: "total_sma_smk", type: "INTEGER DEFAULT 0", desc: "Total jumlah sekolah dari Dapodik" },
        { name: "grade_12_students", type: "INTEGER DEFAULT 0", desc: "Jumlah siswa kelas 12 aktif" },
        { name: "nearest_airport_code", type: "VARCHAR(5)", desc: "IATA Code Bandara terdekat (cth: 'UPG')" },
        { name: "distance_to_airport_km", type: "NUMERIC(6,2)", desc: "Jarak terestrial ke bandara (km)" },
        { name: "accuracy_score", type: "NUMERIC(5,2)", desc: "Skor Algoritma Akurasi (0.00 - 100.00%)" },
        { name: "tier_status", type: "VARCHAR(20)", desc: "'HOTSPOT_90', 'HIGH_POTENTIAL', 'MEDIUM'" }
      ]
    },
    {
      name: "dim_airports",
      description: "Data simpul bandara penerbangan komersial & perintis",
      columns: [
        { name: "iata_code", type: "VARCHAR(3) PRIMARY KEY", desc: "Kode Bandara IATA (UPG, CGK, BPN, DPS)" },
        { name: "name", type: "VARCHAR(150) NOT NULL", desc: "Nama Lengkap Bandara" },
        { name: "city_location", type: "VARCHAR(100)", desc: "Kota Lokasi" },
        { name: "geom", type: "GEOMETRY(Point, 4326)", desc: "Koordinat titik lokasi bandara" },
        { name: "airport_tier", type: "SMALLINT", desc: "Tier 1 (Hub Utama), Tier 2 (Regional), Tier 3 (Perintis)" },
        { name: "daily_commercial_flights", type: "INTEGER", desc: "Rata-rata lalu lintas penerbangan harian" }
      ]
    },
    {
      name: "dim_schools",
      description: "Master direktori target SMA/SMK/MA se-Indonesia",
      columns: [
        { name: "npsn", type: "VARCHAR(10) PRIMARY KEY", desc: "Nomor Pokok Sekolah Nasional" },
        { name: "regency_id", type: "VARCHAR(10) REFERENCES dim_regencies_spatial(id)", desc: "Relasi Kab/Kota" },
        { name: "name", type: "VARCHAR(180) NOT NULL", desc: "Nama Sekolah (SMAN 1 Makassar)" },
        { name: "school_type", type: "VARCHAR(30)", desc: "'SMA_NEGERI', 'SMK_NEGERI', 'SMA_SWASTA', 'SMK_SWASTA'" },
        { name: "accreditation", type: "VARCHAR(2)", desc: "'A', 'B', 'C', 'Unggul'" },
        { name: "grade_12_count", type: "INTEGER NOT NULL", desc: "Estimasi populasi siswa kelas 12" },
        { name: "bk_teacher_name", type: "VARCHAR(120)", desc: "Nama Koordinator Guru BK" },
        { name: "bk_teacher_phone", type: "VARCHAR(25)", desc: "Nomor WhatsApp Guru BK" },
        { name: "visit_status", type: "VARCHAR(30)", desc: "'NEW_TARGET', 'LETTER_SENT', 'VISITED', 'CLOSING_COMPLETE'" },
        { name: "geom", type: "GEOMETRY(Point, 4326)", desc: "Koordinat presisi gerbang sekolah (GPS)" }
      ]
    },
    {
      name: "fact_marketing_teams",
      description: "Tim marketing dan petugas sosialisasi lapangan",
      columns: [
        { name: "id", type: "VARCHAR(30) PRIMARY KEY", desc: "ID Tim (contoh: 'team-alpha-sulsel')" },
        { name: "team_name", type: "VARCHAR(100) NOT NULL", desc: "Nama Regu (Tim Alpha Sulselbar)" },
        { name: "leader_name", type: "VARCHAR(100) NOT NULL", desc: "Nama Penanggung Jawab Tim" },
        { name: "assigned_island_region", type: "VARCHAR(50)", desc: "Wilayah Operasional Pulau" },
        { name: "target_quota_leads", type: "INTEGER", desc: "Target perolehan data leads siswa" },
        { name: "target_closing_students", type: "INTEGER", desc: "Target pendaftaran closing siswa" }
      ]
    },
    {
      name: "fact_field_visits",
      description: "Log check-in GPS real-time dan histori kunjungan sekolah tim marketing",
      columns: [
        { name: "id", type: "BIGSERIAL PRIMARY KEY", desc: "ID Transaksi Kunjungan" },
        { name: "team_id", type: "VARCHAR(30) REFERENCES fact_marketing_teams(id)", desc: "Tim yang bertugas" },
        { name: "school_npsn", type: "VARCHAR(10) REFERENCES dim_schools(npsn)", desc: "Sekolah yang dikunjungi" },
        { name: "checkin_time", type: "TIMESTAMPTZ DEFAULT NOW()", desc: "Waktu presisi check-in lapangan" },
        { name: "checkout_time", type: "TIMESTAMPTZ", desc: "Waktu selesai sosialisasi" },
        { name: "gps_checkin_geom", type: "GEOMETRY(Point, 4326)", desc: "Koordinat GPS saat tim klik check-in" },
        { name: "students_attended", type: "INTEGER", desc: "Jumlah siswa hadir sosialisasi" },
        { name: "notes", type: "TEXT", desc: "Catatan hasil sosialisasi dan respon guru BK" }
      ]
    },
    {
      name: "fact_student_leads_realtime",
      description: "Data siswa yang mengisi QR E-Questionnaire secara real-time dari aula/kelas",
      columns: [
        { name: "id", type: "UUID PRIMARY KEY DEFAULT gen_random_uuid()", desc: "Unique Lead ID" },
        { name: "school_npsn", type: "VARCHAR(10) REFERENCES dim_schools(npsn)", desc: "Sekolah Asal Siswa" },
        { name: "student_name", type: "VARCHAR(120) NOT NULL", desc: "Nama Lengkap Siswa" },
        { name: "student_phone", type: "VARCHAR(25) NOT NULL", desc: "Nomor WhatsApp Siswa" },
        { name: "program_interest", type: "VARCHAR(30) NOT NULL", desc: "'GROUND_STAFF', 'FLIGHT_ATTENDANT', 'AVSEC'" },
        { name: "height_cm", type: "SMALLINT", desc: "Tinggi Badan Siswa (cm)" },
        { name: "weight_kg", type: "SMALLINT", desc: "Berat Badan Siswa (kg)" },
        { name: "english_skill_level", type: "VARCHAR(20)", desc: "'BASIC', 'INTERMEDIATE', 'ADVANCED'" },
        { name: "financial_readiness", type: "VARCHAR(30)", desc: "'MANDIRI', 'BEASISWA', 'KREDIT_PENDIDIKAN'" },
        { name: "is_closed", type: "BOOLEAN DEFAULT FALSE", desc: "Status apakah sudah resmi daftar" },
        { name: "created_at", type: "TIMESTAMPTZ DEFAULT NOW()", desc: "Timestamp pengisian formulir" }
      ]
    }
  ],

  // Kueri Spasial PostGIS Unggulan (Production Ready SQL)
  sqlQueries: [
    {
      title: "1. Kueri Radius Buffer 45 KM Bandara untuk Penentuan Prioritas",
      sql: `-- Mencari seluruh SMA/SMK dalam radius 45km dari Bandara Sultan Hasanuddin (UPG)
SELECT 
    s.npsn,
    s.name AS nama_sekolah,
    s.grade_12_count,
    ROUND((ST_Distance(s.geom::geography, a.geom::geography) / 1000)::numeric, 2) AS jarak_bandara_km
FROM dim_schools s
CROSS JOIN dim_airports a
WHERE a.iata_code = 'UPG'
  AND ST_DWithin(s.geom::geography, a.geom::geography, 45000)
ORDER BY jarak_bandara_km ASC;`
    },
    {
      title: "2. Kueri PostGIS K-Means Clustering untuk Smart Route Tim Roadshow",
      sql: `-- Mengelompokkan 15 sekolah terdekat menjadi 3 klaster rute harian roadshow (Hari 1, Hari 2, Hari 3)
SELECT 
    npsn,
    name,
    grade_12_count,
    ST_ClusterKMeans(geom, 3) OVER () AS cluster_route_id,
    ST_AsGeoJSON(geom) AS geojson_point
FROM dim_schools
WHERE regency_id = 'reg-mks';`
    },
    {
      title: "3. Kueri Real-time Lead Heatmap Agregasi Spasial",
      sql: `-- Menghitung intensitas minat program per kabupaten/kota secara real-time
SELECT 
    r.id,
    r.name AS nama_wilayah,
    COUNT(l.id) AS total_leads,
    COUNT(CASE WHEN l.program_interest = 'GROUND_STAFF' THEN 1 END) AS leads_ground_staff,
    COUNT(CASE WHEN l.program_interest = 'FLIGHT_ATTENDANT' THEN 1 END) AS leads_flight_attendant,
    COUNT(CASE WHEN l.program_interest = 'AVSEC' THEN 1 END) AS leads_avsec,
    r.centroid_geom
FROM dim_regencies_spatial r
JOIN dim_schools s ON s.regency_id = r.id
JOIN fact_student_leads_realtime l ON l.school_npsn = s.npsn
WHERE l.created_at >= NOW() - INTERVAL '30 days'
GROUP BY r.id, r.name, r.centroid_geom
ORDER BY total_leads DESC;`
    }
  ]
};
