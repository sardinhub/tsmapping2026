/**
 * AeroMap Intelligence - Interactive Leaflet GIS Engine
 * Visualisasi Peta Gugus Pulau, Hotspot Akurasi >90%, Bandara, dan Rute Sekolah
 */

const AERO_MAP = {
  map: null,
  markersLayer: null,
  airportsLayer: null,
  schoolsLayer: null,
  routesLayer: null,
  pingLayer: null,
  currentRegencyId: null,

  init: function() {
    // Inisialisasi Leaflet di canvas 'map'
    this.map = L.map('map', {
      center: [-2.5, 118.0],
      zoom: 5,
      minZoom: 4,
      maxZoom: 16,
      zoomControl: false
    });

    // Zoom control diposisikan di kanan bawah agar tidak bertabrakan dengan HUD
    L.control.zoom({ position: 'bottomright' }).addTo(this.map);

    // Basemap: CartoDB Dark Matter (Sleek High-Tech Cyber GIS)
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a> | AeroMap Intelligence GIS',
      subdomains: 'abcd',
      maxZoom: 19
    }).addTo(this.map);

    // Layer Groups
    this.markersLayer = L.layerGroup().addTo(this.map);
    this.airportsLayer = L.layerGroup().addTo(this.map);
    this.schoolsLayer = L.layerGroup().addTo(this.map);
    this.routesLayer = L.layerGroup().addTo(this.map);
    this.pingLayer = L.layerGroup().addTo(this.map);

    this.renderAirports();
    this.renderRegencyMarkers();

    // Event listener untuk klik peta
    this.map.on('click', () => {
      // Clear route lines if clicking empty area
    });
  },

  /**
   * Render Simpul Bandara Strategis (Airports)
   */
  renderAirports: function() {
    this.airportsLayer.clearLayers();

    AEROMAP_DATA.airports.forEach(airport => {
      const airportIcon = L.divIcon({
        className: 'custom-airport-marker',
        html: `
          <div class="airport-marker-wrapper" title="${airport.name} (${airport.code})">
            <div class="airport-radar-ring"></div>
            <div class="airport-core">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.3c.4-.2.6-.6.5-1.1z"/>
              </svg>
            </div>
          </div>
        `,
        iconSize: [32, 32],
        iconAnchor: [16, 16]
      });

      const marker = L.marker([airport.lat, airport.lng], { icon: airportIcon });
      marker.bindPopup(`
        <div class="cyber-popup airport-popup">
          <div class="popup-tag">HUB BANDARA STRATEGIS</div>
          <h4 class="popup-title">${airport.code} - ${airport.name}</h4>
          <p class="popup-sub">${airport.city} • Tier ${airport.tier}</p>
          <div class="popup-stat-row">
            <span>Penerbangan Harian:</span>
            <strong>~${airport.dailyFlights} Flights/Day</strong>
          </div>
        </div>
      `);
      this.airportsLayer.addLayer(marker);
    });
  },

  /**
   * Render Marker Kabupaten/Kota Berdasarkan Wilayah
   */
  renderRegencyMarkers: function(filterRegionId = null) {
    this.markersLayer.clearLayers();

    const regencies = filterRegionId 
      ? AEROMAP_DATA.regencies.filter(r => r.regionId === filterRegionId)
      : AEROMAP_DATA.regencies;

    regencies.forEach(reg => {
      const isHotspot = reg.accuracyScore >= 90;
      const markerColor = isHotspot ? '#10b981' : (reg.accuracyScore >= 80 ? '#06b6d4' : '#f59e0b');
      
      const customIcon = L.divIcon({
        className: 'custom-regency-marker',
        html: `
          <div class="regency-pin ${isHotspot ? 'is-hotspot' : ''}" style="--accent-color: ${markerColor}">
            <div class="pulse-wave"></div>
            <div class="pin-badge">
              <span class="score-number">${reg.accuracyScore}%</span>
            </div>
            <div class="pin-label">${reg.name}</div>
          </div>
        `,
        iconSize: [44, 44],
        iconAnchor: [22, 22]
      });

      const marker = L.marker([reg.lat, reg.lng], { icon: customIcon });
      
      marker.on('click', () => {
        window.AERO_APP.selectRegency(reg.id);
      });

      marker.bindTooltip(`
        <div class="quick-tooltip">
          <strong>${reg.name}</strong> (${reg.accuracyScore}%)<br/>
          <span>Bandara: ${reg.nearestAirport}</span><br/>
          <span>Total Siswa Kls 12: ${reg.grade12Students.toLocaleString()}</span>
        </div>
      `, { direction: 'top', offset: [0, -20] });

      this.markersLayer.addLayer(marker);
    });
  },

  /**
   * Zoom ke Pulau Tertentu (Macro Island Drilldown)
   */
  zoomToRegion: function(regionId) {
    if (regionId === 'all') {
      this.map.flyTo([-2.5, 118.0], 5, { duration: 1.2 });
      this.renderRegencyMarkers(null);
      this.schoolsLayer.clearLayers();
      this.routesLayer.clearLayers();
      return;
    }

    const region = AEROMAP_DATA.macroRegions.find(r => r.id === regionId);
    if (!region) return;

    this.map.flyTo(region.center, region.zoom, { duration: 1.4 });
    this.renderRegencyMarkers(regionId);
    this.schoolsLayer.clearLayers();
    this.routesLayer.clearLayers();
  },

  /**
   * Zoom ke Kabupaten/Kota & Render Target Sekolah beserta Smart Route
   */
  zoomToRegency: function(regencyId) {
    this.currentRegencyId = regencyId;
    const regency = AEROMAP_DATA.regencies.find(r => r.id === regencyId);
    if (!regency) return;

    this.map.flyTo([regency.lat, regency.lng], 12, { duration: 1.2 });
    this.renderSchoolMarkers(regencyId);
  },

  /**
   * Render Titik SMA/SMK dan Garis Rute Roadshow
   */
  renderSchoolMarkers: function(regencyId) {
    this.schoolsLayer.clearLayers();
    this.routesLayer.clearLayers();

    const schools = AEROMAP_DATA.schools.filter(s => s.regencyId === regencyId);
    if (schools.length === 0) return;

    const latlngs = [];

    schools.forEach((sch, index) => {
      latlngs.push([sch.lat, sch.lng]);

      const statusBadgeColors = {
        'Target Baru': '#06b6d4',
        'Surat Masuk': '#f59e0b',
        'Selesai Sosialisasi': '#10b981',
        'Closing Pendaftaran': '#6366f1'
      };
      const badgeColor = statusBadgeColors[sch.status] || '#10b981';

      const schoolIcon = L.divIcon({
        className: 'custom-school-marker',
        html: `
          <div class="school-pin-container" style="--pin-color: ${badgeColor}">
            <div class="school-pin-glow"></div>
            <div class="school-pin-body">
              <span class="school-order">${index + 1}</span>
            </div>
            <div class="school-pin-name">${sch.name}</div>
          </div>
        `,
        iconSize: [36, 36],
        iconAnchor: [18, 36]
      });

      const marker = L.marker([sch.lat, sch.lng], { icon: schoolIcon });

      marker.bindPopup(`
        <div class="cyber-popup school-popup">
          <div class="popup-tag" style="background: ${badgeColor}22; color: ${badgeColor}; border: 1px solid ${badgeColor}55">
            ${sch.status.toUpperCase()}
          </div>
          <h4 class="popup-title">${sch.name}</h4>
          <p class="popup-sub">${sch.category} • Siswa Kls 12: <strong>${sch.grade12Count}</strong></p>
          
          <div class="popup-divider"></div>
          
          <div class="popup-row">
            <span>Kecenderungan Minat:</span>
            <strong style="color: #10b981">${sch.programDominant}</strong>
          </div>
          <div class="popup-row">
            <span>Rute Klaster:</span>
            <span>${sch.clusterRoute}</span>
          </div>
          <div class="popup-row">
            <span>Kontak Guru BK:</span>
            <strong>${sch.bkContact}</strong>
          </div>
          <div class="popup-row">
            <span>WhatsApp BK:</span>
            <a href="https://wa.me/${sch.bkPhone.replace(/[^0-9]/g, '')}" target="_blank" class="bk-wa-link">${sch.bkPhone}</a>
          </div>

          <div class="popup-actions">
            <button class="btn-popup-action" onclick="window.AERO_APP.triggerLeadSimulationForSchool('${sch.id}')">
              ⚡ Simulasi Lead QR Masuk
            </button>
          </div>
        </div>
      `);

      this.schoolsLayer.addLayer(marker);
    });

    // Gambar Garis Rute Roadshow (Connecting Polyline) jika terdapat minimal 2 sekolah
    if (latlngs.length > 1) {
      const routeLine = L.polyline(latlngs, {
        color: '#06b6d4',
        weight: 3,
        dashArray: '8, 8',
        opacity: 0.8
      });
      this.routesLayer.addLayer(routeLine);
    }
  },

  /**
   * Efek Radar Ping Gelombang saat Siswa Mengisi QR Code
   */
  triggerRadarPing: function(lat, lng, schoolName, studentName, program) {
    const pingIcon = L.divIcon({
      className: 'live-ping-marker',
      html: `
        <div class="sonar-emitter">
          <div class="sonar-wave wave-1"></div>
          <div class="sonar-wave wave-2"></div>
          <div class="sonar-wave wave-3"></div>
          <div class="sonar-center">⚡</div>
        </div>
      `,
      iconSize: [60, 60],
      iconAnchor: [30, 30]
    });

    const pingMarker = L.marker([lat, lng], { icon: pingIcon });
    this.pingLayer.addLayer(pingMarker);

    // Audio Synthetic Chime via Web Audio API
    this.playRadarBeep();

    // Hapus marker ping setelah 6 detik
    setTimeout(() => {
      this.pingLayer.removeLayer(pingMarker);
    }, 6000);
  },

  /**
   * Sintesis Suara Sonar Radar (Web Audio API - Murni Client-side tanpa file external)
   */
  playRadarBeep: function() {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime); // Pitch A5
      osc.frequency.exponentialRampToValueAtTime(1760, ctx.currentTime + 0.18); // Ascending chirp

      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.36);
    } catch (e) {
      // Audio context might be restricted before user interaction
    }
  }
};
