/**
 * AeroMap Intelligence - Field Marketing Tracker
 * Modul Tracking Performa Tim Marketing Lapangan, Check-in GPS & Leaderboard
 */

const AERO_TRACKER = {
  activeFilterRegion: 'all',

  init: function() {
    this.renderKPIs();
    this.renderLeaderboard();
    this.renderFeed();
  },

  /**
   * Hitung dan Render Agregat KPI Nasional
   */
  renderKPIs: function() {
    const teams = AEROMAP_DATA.marketingTeams;

    const totalTeams = teams.length;
    const totalAssignedSchools = teams.reduce((acc, t) => acc + t.assignedSchools, 0);
    const totalVisitedSchools = teams.reduce((acc, t) => acc + t.visitedSchools, 0);
    const totalLeadsTarget = teams.reduce((acc, t) => acc + t.leadsTarget, 0);
    const totalLeadsCollected = teams.reduce((acc, t) => acc + t.leadsCollected, 0);
    const totalClosingAchieved = teams.reduce((acc, t) => acc + t.closingAchieved, 0);
    const totalClosingTarget = teams.reduce((acc, t) => acc + t.closingTarget, 0);

    const visitCompletionRate = ((totalVisitedSchools / totalAssignedSchools) * 100).toFixed(1);
    const leadsRate = ((totalLeadsCollected / totalLeadsTarget) * 100).toFixed(1);
    const avgConversionRate = ((totalClosingAchieved / totalLeadsCollected) * 100).toFixed(1);
    const closingRate = ((totalClosingAchieved / totalClosingTarget) * 100).toFixed(1);

    const kpiContainer = document.getElementById('tracker-kpi-container');
    if (!kpiContainer) return;

    kpiContainer.innerHTML = `
      <div class="kpi-card">
        <div class="kpi-icon-box" style="background: rgba(16, 185, 129, 0.15); color: #10b981;">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
        </div>
        <div class="kpi-meta">
          <div class="kpi-label">TOTAL TIM LAPANGAN</div>
          <div class="kpi-val">${totalTeams} <span class="kpi-sub">Regu Roadshow</span></div>
          <div class="kpi-foot" style="color: #10b981">● Semua Tim Bertugas Aktif</div>
        </div>
      </div>

      <div class="kpi-card">
        <div class="kpi-icon-box" style="background: rgba(6, 182, 212, 0.15); color: #06b6d4;">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4"/><path d="M2 7h20"/></svg>
        </div>
        <div class="kpi-meta">
          <div class="kpi-label">SEKOLAH TERKUNJUNGI</div>
          <div class="kpi-val">${totalVisitedSchools} <span class="kpi-sub">/ ${totalAssignedSchools} SMA</span></div>
          <div class="kpi-progress-bar">
            <div class="kpi-progress-fill" style="width: ${visitCompletionRate}%; background: #06b6d4;"></div>
          </div>
          <div class="kpi-foot">${visitCompletionRate}% Target Kunjungan Selesai</div>
        </div>
      </div>

      <div class="kpi-card">
        <div class="kpi-icon-box" style="background: rgba(245, 158, 11, 0.15); color: #f59e0b;">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
        </div>
        <div class="kpi-meta">
          <div class="kpi-label">TOTAL LEADS TERKUMPUL</div>
          <div class="kpi-val">${totalLeadsCollected.toLocaleString()} <span class="kpi-sub">Siswa</span></div>
          <div class="kpi-progress-bar">
            <div class="kpi-progress-fill" style="width: ${leadsRate}%; background: #f59e0b;"></div>
          </div>
          <div class="kpi-foot">${leadsRate}% Capaian vs Target (${totalLeadsTarget.toLocaleString()})</div>
        </div>
      </div>

      <div class="kpi-card">
        <div class="kpi-icon-box" style="background: rgba(99, 102, 241, 0.15); color: #6366f1;">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/></svg>
        </div>
        <div class="kpi-meta">
          <div class="kpi-label">CLOSING RESMI & DAFTAR</div>
          <div class="kpi-val">${totalClosingAchieved} <span class="kpi-sub">/ ${totalClosingTarget} Target</span></div>
          <div class="kpi-progress-bar">
            <div class="kpi-progress-fill" style="width: ${closingRate}%; background: #6366f1;"></div>
          </div>
          <div class="kpi-foot" style="color: #6366f1">Rasio Konversi: <strong>${avgConversionRate}%</strong></div>
        </div>
      </div>
    `;
  },

  /**
   * Render Tabel Leaderboard & Kartu Tim Marketing
   */
  renderLeaderboard: function() {
    const container = document.getElementById('tracker-teams-list');
    if (!container) return;

    // Urutkan tim berdasarkan KPI Percentage tertinggi
    const sortedTeams = [...AEROMAP_DATA.marketingTeams].sort((a, b) => b.kpiPercentage - a.kpiPercentage);

    container.innerHTML = sortedTeams.map((team, index) => {
      const isTop = index === 0;
      const rankBadge = index === 0 ? '🥇 Rank 1' : (index === 1 ? '🥈 Rank 2' : (index === 2 ? '🥉 Rank 3' : `Rank ${index + 1}`));

      return `
        <div class="team-card ${isTop ? 'is-top-performer' : ''}">
          <div class="team-card-header">
            <div class="team-identity">
              <img src="${team.avatar}" alt="${team.leader}" class="team-avatar" />
              <div>
                <div class="team-name-row">
                  <h4 class="team-title">${team.name}</h4>
                  <span class="rank-pill ${isTop ? 'pill-gold' : ''}">${rankBadge}</span>
                </div>
                <div class="team-leader">Leader: <strong>${team.leader}</strong> (${team.membersCount} Personel)</div>
                <div class="team-coverage">📍 ${team.regionCoverage}</div>
              </div>
            </div>
            <div class="team-kpi-score">
              <div class="kpi-score-number">${team.kpiPercentage}%</div>
              <div class="kpi-score-label">KPI Index</div>
            </div>
          </div>

          <div class="team-stats-grid">
            <div class="team-stat-box">
              <span class="stat-box-label">Kunjungan Sekolah</span>
              <strong class="stat-box-val">${team.visitedSchools} / ${team.assignedSchools}</strong>
              <div class="stat-micro-bar">
                <div class="stat-micro-fill" style="width: ${(team.visitedSchools / team.assignedSchools) * 100}%"></div>
              </div>
            </div>

            <div class="team-stat-box">
              <span class="stat-box-label">Leads Siswa</span>
              <strong class="stat-box-val">${team.leadsCollected.toLocaleString()}</strong>
              <span class="stat-box-sub">Target: ${team.leadsTarget.toLocaleString()}</span>
            </div>

            <div class="team-stat-box">
              <span class="stat-box-label">Closing Pendaftar</span>
              <strong class="stat-box-val text-indigo">${team.closingAchieved} Siswa</strong>
              <span class="stat-box-sub">Target: ${team.closingTarget}</span>
            </div>

            <div class="team-stat-box">
              <span class="stat-box-label">Conversion Rate</span>
              <strong class="stat-box-val text-emerald">${team.conversionRate}%</strong>
              <span class="stat-box-sub">Tinggi</span>
            </div>
          </div>

          <div class="team-checkin-banner">
            <div class="checkin-indicator">
              <span class="live-dot-pulse"></span>
              <strong>Aktivitas Terakhir:</strong> ${team.lastCheckin.location} (${team.lastCheckin.time})
            </div>
            <div class="checkin-detail-text">${team.lastCheckin.activity} (+${team.lastCheckin.leadsGained} Leads)</div>
          </div>

          <div class="team-actions-row">
            <a href="https://wa.me/${team.phone.replace(/[^0-9]/g, '')}" target="_blank" class="btn-team-action btn-wa">
              📱 WhatsApp Leader
            </a>
            <button class="btn-team-action btn-checkin" onclick="window.AERO_APP.openCheckinModal('${team.id}')">
              📍 Log Check-in Baru
            </button>
          </div>
        </div>
      `;
    }).join('');
  },

  /**
   * Render Timeline Feed Aktivitas Lapangan
   */
  renderFeed: function() {
    const feedContainer = document.getElementById('tracker-live-feed');
    if (!feedContainer) return;

    feedContainer.innerHTML = AEROMAP_DATA.liveActivityFeed.map(feed => {
      let iconColor = '#06b6d4';
      let iconSvg = `<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>`;

      if (feed.type === 'lead') {
        iconColor = '#10b981';
        iconSvg = `<path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/>`;
      } else if (feed.type === 'closing') {
        iconColor = '#6366f1';
        iconSvg = `<circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/>`;
      } else if (feed.type === 'checkin') {
        iconColor = '#f59e0b';
        iconSvg = `<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>`;
      }

      return `
        <div class="feed-item">
          <div class="feed-icon" style="background: ${iconColor}22; color: ${iconColor}; border: 1px solid ${iconColor}44">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">${iconSvg}</svg>
          </div>
          <div class="feed-content">
            <div class="feed-meta">
              <span class="feed-team">${feed.team}</span>
              <span class="feed-time">${feed.timestamp}</span>
            </div>
            <div class="feed-title">${feed.event} di <strong>${feed.school}</strong></div>
            <div class="feed-details">${feed.details}</div>
          </div>
        </div>
      `;
    }).join('');
  },

  /**
   * Menambahkan Feed Baru secara Realtime
   */
  addLiveFeed: function(newFeed) {
    AEROMAP_DATA.liveActivityFeed.unshift(newFeed);
    this.renderFeed();
    this.renderKPIs();
  }
};
