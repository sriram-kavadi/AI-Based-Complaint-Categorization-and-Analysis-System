/* ============================================================
   Submit — Complaint form with validation & AI processing
   ============================================================ */

const SubmitView = (() => {

  function render() {
    const container = document.getElementById('view-content');
    container.innerHTML = `
      <div class="view-container">
        <div class="page-header">
          <h2>Submit a Complaint</h2>
          <p>Provide your details and describe the incident. Our AI system will automatically categorize your complaint.</p>
        </div>

        <div style="max-width: 680px;">
          <div class="glass-card" style="padding: 32px;">
            <form id="complaint-form" novalidate>
              <!-- Complainant Name -->
              <div class="form-group" id="fg-name">
                <label class="form-label" for="input-name">
                  Complainant Full Name <span class="required">*</span>
                </label>
                <input type="text" class="form-input" id="input-name" placeholder="Enter your full name" autocomplete="name" required>
                <div class="form-error" id="err-name">Please enter your full name.</div>
              </div>

              <!-- Contact -->
              <div class="form-group" id="fg-contact">
                <label class="form-label" for="input-contact">
                  Contact (Phone or Email) <span class="required">*</span>
                </label>
                <input type="text" class="form-input" id="input-contact" placeholder="e.g. 9876543210 or name@email.com" autocomplete="email tel" required>
                <div class="form-error" id="err-contact">Please provide a valid phone number or email address.</div>
              </div>

              <!-- Description -->
              <div class="form-group" id="fg-desc">
                <label class="form-label" for="input-desc">
                  Detailed Description of the Incident <span class="required">*</span>
                </label>
                <textarea class="form-textarea" id="input-desc" placeholder="Describe what happened in detail. Include dates, locations, persons involved, and any other relevant information..." required></textarea>
                <div class="form-hint" id="char-count">Minimum 20 characters required</div>
                <div class="form-error" id="err-desc">Please provide a detailed description (at least 20 characters).</div>
              </div>

              <!-- Security Notice -->
              <div style="display:flex; align-items:flex-start; gap:10px; padding:14px; background:rgba(59,130,246,0.08); border-radius:var(--radius-md); border:1px solid rgba(59,130,246,0.15); margin-bottom:24px;">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--navy-500)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0; margin-top:1px;"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                <div style="font-size:12px; color:var(--slate-400); line-height:1.5;">
                <strong style="color:var(--navy-900);">Secure Submission</strong><br>
                  Your complaint will be encrypted and securely stored. A unique Complaint ID will be generated for tracking purposes.
                </div>
              </div>

              <button type="submit" class="btn btn-primary" id="submit-btn" style="width:100%; padding:14px;">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/></svg>
                Submit Secure Complaint
              </button>
            </form>

            <!-- Success State (hidden by default) -->
            <div id="submit-success" style="display: none;"></div>
          </div>
        </div>
      </div>
    `;

    attachFormEvents();
  }

  function attachFormEvents() {
    const form = document.getElementById('complaint-form');
    const descInput = document.getElementById('input-desc');
    const charCount = document.getElementById('char-count');

    // Live character count
    descInput?.addEventListener('input', () => {
      const len = descInput.value.trim().length;
      charCount.textContent = len < 20
        ? `${len}/20 characters (minimum 20 required)`
        : `${len} characters ✓`;
      charCount.style.color = len >= 20 ? 'var(--green-400)' : 'var(--slate-500)';
    });

    form?.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!validateForm()) return;

      const name = document.getElementById('input-name').value.trim();
      const contact = document.getElementById('input-contact').value.trim();
      const description = document.getElementById('input-desc').value.trim();

      // Show AI processing overlay
      showAIProcessing();

      // Run mock classifier
      const result = await Classifier.classifyAsync(description);

      // Hide overlay
      hideAIProcessing();

      // Save to store
      const record = ComplaintStore.addComplaint({
        name,
        contact,
        description,
        category: result.category,
        tags: result.tags,
        confidence: result.confidence,
      });

      // Show success
      showSuccess(record, result);
    });
  }

  function validateForm() {
    let valid = true;

    const name = document.getElementById('input-name').value.trim();
    const contact = document.getElementById('input-contact').value.trim();
    const desc = document.getElementById('input-desc').value.trim();

    // Name
    const fgName = document.getElementById('fg-name');
    if (!name) {
      fgName.classList.add('error');
      valid = false;
    } else {
      fgName.classList.remove('error');
    }

    // Contact — email or phone
    const fgContact = document.getElementById('fg-contact');
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact);
    const isPhone = /^[+]?\d{7,15}$/.test(contact.replace(/[\s-]/g, ''));
    if (!isEmail && !isPhone) {
      fgContact.classList.add('error');
      valid = false;
    } else {
      fgContact.classList.remove('error');
    }

    // Description
    const fgDesc = document.getElementById('fg-desc');
    if (desc.length < 20) {
      fgDesc.classList.add('error');
      valid = false;
    } else {
      fgDesc.classList.remove('error');
    }

    return valid;
  }

  function showAIProcessing() {
    const overlay = document.createElement('div');
    overlay.className = 'ai-overlay';
    overlay.id = 'ai-overlay';
    overlay.innerHTML = `
      <div class="ai-spinner"></div>
      <div class="ai-status-text" id="ai-status">Analyzing complaint text...</div>
      <div class="ai-sub-text">AI Classification Engine Processing</div>
    `;
    document.body.appendChild(overlay);

    // Cycle through status messages
    const messages = [
      'Analyzing complaint text...',
      'Running NLP classification...',
      'Identifying category patterns...',
      'Extracting relevant keywords...',
      'Generating complaint record...',
    ];
    let idx = 0;
    const statusEl = document.getElementById('ai-status');
    const interval = setInterval(() => {
      idx++;
      if (idx < messages.length && statusEl) {
        statusEl.style.opacity = '0';
        setTimeout(() => {
          statusEl.textContent = messages[idx];
          statusEl.style.opacity = '1';
        }, 200);
      } else {
        clearInterval(interval);
      }
    }, 500);
  }

  function hideAIProcessing() {
    const overlay = document.getElementById('ai-overlay');
    if (overlay) overlay.remove();
  }

  function showSuccess(record, result) {
    const form = document.getElementById('complaint-form');
    const successDiv = document.getElementById('submit-success');
    if (form) form.style.display = 'none';

    const catClass = record.category.toLowerCase().replace(/\s+/g, '-');
    const tagsHtml = record.tags.map(t => `<span class="tag-pill">${escapeHtml(t)}</span>`).join(' ');
    const date = new Date(record.createdAt).toLocaleString('en-US', {
      year: 'numeric', month: 'long', day: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });

    successDiv.style.display = 'block';
    successDiv.innerHTML = `
      <div class="success-card" style="max-width:100%;">
        <div class="success-icon">
          <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="var(--green-400)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
        </div>
        <h2>Complaint Submitted Successfully</h2>
        <div class="comp-id">${record.id}</div>

        <div class="result-details">
          <div class="result-row">
            <span class="result-label">Complainant</span>
            <span class="result-value">${escapeHtml(record.name)}</span>
          </div>
          <div class="result-row">
            <span class="result-label">AI Category</span>
            <span class="result-value"><span class="category-badge ${catClass}">${record.category}</span></span>
          </div>
          <div class="result-row">
            <span class="result-label">Confidence</span>
            <span class="result-value">${result.confidence}%</span>
          </div>
          <div class="result-row" style="flex-direction:column; align-items:flex-start; gap:6px;">
            <span class="result-label">Extracted Keywords</span>
            <div>${tagsHtml}</div>
          </div>
          <div class="result-row">
            <span class="result-label">Status</span>
            <span class="status-badge pending">Pending</span>
          </div>
          <div class="result-row">
            <span class="result-label">Filed On</span>
            <span class="result-value" style="font-size:12px;">${date}</span>
          </div>
        </div>

        <div style="margin-top:16px;">
          <div class="result-label" style="margin-bottom:6px;">AI Confidence Level</div>
          <div class="confidence-bar"><div class="confidence-fill" style="width:${result.confidence}%"></div></div>
        </div>

        <div class="success-actions">
          <button class="btn btn-primary" id="btn-submit-another">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Submit Another
          </button>
          <button class="btn btn-secondary" id="btn-go-dashboard">
            View Dashboard
          </button>
        </div>
      </div>
    `;

    document.getElementById('btn-submit-another')?.addEventListener('click', () => {
      render();
    });

    document.getElementById('btn-go-dashboard')?.addEventListener('click', () => {
      App.navigateTo('dashboard');
    });
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  return { render };
})();
