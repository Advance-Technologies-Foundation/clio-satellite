/**
 * Login page functionality for Creatio
 * This script adds a login profile selector dropdown to the login page
 */

// Function to wait for login form elements and add login profile selector
(function waitForLoginElements() {
  const EXCLUDED_DOMAINS = [
    "gitlab.com", "github.com", "bitbucket.org", "google.com",
    "mail.google.com", "youtube.com", "atlassian.net",
    "upsource.creatio.com", "work.creatio.com",
    "community.creatio.com", "academy.creatio.com",
    "www.creatio.com", "marketplace.creatio.com",
    "partners.creatio.com", "events.creatio.com", "blog.creatio.com"
  ];
  if (EXCLUDED_DOMAINS.some(d => window.location.hostname.includes(d))) return;

  function addOption(parent, value, text) {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = text;
    parent.appendChild(option);
    return option;
  }

  const { usernameField, passwordField, loginButton } = getLoginElements();
  waitForLoginElements.attempts = (waitForLoginElements.attempts || 0) + 1;

  if (usernameField && passwordField && loginButton) {
    // Create login profiles container
    const loginProfilesContainer = document.createElement('div');
    loginProfilesContainer.className = 'creatio-satelite-login-profiles-container';

    // Create dropdown select element
    const profileSelect = document.createElement('select');
    profileSelect.className = 'creatio-satelite-login-profile-select';
    profileSelect.setAttribute('aria-label', 'Saved profile');

    // Duotone icons: outline in currentColor, accent in var(--csl-icon-accent)
    const ICONS = {
      login: '<svg width="100%" height="100%" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 1.75h3.25a1.5 1.5 0 0 1 1.5 1.5v9.5a1.5 1.5 0 0 1-1.5 1.5H9.5"/><path d="M1.75 8h7.5M6.75 5l3 3-3 3" stroke="var(--csl-icon-accent, #ff5722)"/></svg>',
      settings: '<svg width="100%" height="100%" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6.38 3.54L6.76 1.62L9.24 1.62L9.62 3.54L10.01 3.70L11.63 2.61L13.39 4.37L12.30 5.99L12.46 6.38L14.38 6.76L14.38 9.24L12.46 9.62L12.30 10.01L13.39 11.63L11.63 13.39L10.01 12.30L9.62 12.46L9.24 14.38L6.76 14.38L6.38 12.46L5.99 12.30L4.37 13.39L2.61 11.63L3.70 10.01L3.54 9.62L1.62 9.24L1.62 6.76L3.54 6.38L3.70 5.99L2.61 4.37L4.37 2.61L5.99 3.70z"/><circle cx="8" cy="8" r="2" fill="var(--csl-icon-accent, #ff5722)" stroke="none"/></svg>',
      environments: '<svg width="100%" height="100%" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="1.75" y="1.75" width="12.5" height="12.5" rx="1.5"/><path d="M1.75 6h12.5M1.75 10h12.5M7.5 3.9h4.25M7.5 8h4.25M7.5 12.1h4.25"/><g fill="var(--csl-icon-accent, #ff5722)" stroke="none"><circle cx="4.5" cy="3.9" r="1"/><circle cx="4.5" cy="8" r="1"/><circle cx="4.5" cy="12.1" r="1"/></g></svg>',
    };

    // Menu entries at the end of the dropdown; picking one opens the page and keeps the profile selected
    const MENU_ACTIONS = {
      '__csl_manage_profiles__': { text: 'Manage profiles…', action: 'openOptionsPage', icon: 'settings' },
      '__csl_environments__': { text: 'Environments…', action: 'openEnvironmentsPage', icon: 'environments' },
    };
    // The option itself, not its value: two profiles may share a user name (default and site one)
    let lastProfileOption = null;
    const savedUrl = option => (optionProfiles.get(option)?.profile.url || '').trim();
    const selectedProfileOption = () => profileSelect.options[profileSelect.selectedIndex] || null;
    profileSelect.addEventListener('change', () => {
      const menuItem = MENU_ACTIONS[profileSelect.value];
      if (!menuItem) {
        lastProfileOption = selectedProfileOption();
        return;
      }
      if (lastProfileOption) lastProfileOption.selected = true;
      openExtensionPage(menuItem.action);
    });

    // Get current profiles and add the new one
    ClioProfiles.load({}, (data) => {
      const profiles = data.userProfiles;
      const currentUrl = window.location.origin;

      if (profiles.length === 0) {
        // If no profiles are found, add a default option
        addOption(profileSelect, '', 'Setup user in options');
      }
      
      // Filter profiles by URL: show profiles with matching URL or empty URL (default)
      const normalizeUrl = (url) => {
        try {
          const { hostname, pathname, port } = new URL(url);
          return `${hostname}${port ? ':' + port : ''}${pathname}`.replace(/\/$/, '').toLowerCase();
        } catch {
          return url.replace(/\/$/, '').toLowerCase();
        }
      };
      const availableProfiles = profiles.filter(profile => {
        if (!profile.url || profile.url.trim() === '') {
          return true; // Default profiles (no URL) show everywhere
        }
        // Normalize by stripping protocol — http:// and https:// both match
        const normalizedProfileUrl = normalizeUrl(profile.url);
        const normalizedHref = normalizeUrl(window.location.href);
        // Whole host and whole path parts: a profile for crm.example.co must not fit crm.example.com
        return normalizedHref === normalizedProfileUrl || normalizedHref.startsWith(`${normalizedProfileUrl}/`);
      });
      // Profiles saved for this site go first, the closest URL match on top, so the first option (selected
      // by default) is never the common Supervisor when the site has its own profile. The sort is stable.
      const matchLength = profile => normalizeUrl((profile.url || '').trim()).length;
      availableProfiles.sort((a, b) => matchLength(b) - matchLength(a));
      
      // Add default option if no profiles available for this URL
      if (availableProfiles.length === 0) {
        addOption(profileSelect, '', 'No profiles for this URL');
      }
      
      const addProfileOption = (profile, password, note = '') => {
        const option = document.createElement('option');
        option.value = profile.username;

        // Display format: "alias (username)" if alias exists, otherwise just "username"
        const displayText = profile.alias && profile.alias.trim() !== '' 
          ? `${profile.alias} (${profile.username})` 
          : profile.username;
        option.textContent = displayText + note;
        optionProfiles.set(option, { profile, password });
        
        option.dataset.username = profile.username;
        option.dataset.alias = profile.alias || '';
        option.dataset.url = profile.url || '';
        option.dataset.autologin = profile.autologin ? 'true' : 'false';
        profileSelect.appendChild(option);
      };
      availableProfiles.forEach(profile => {
        addProfileOption(profile, profile.password);
        // Creatio did not confirm a password change: either of the two may be the one that works
        if (profile.pendingPassword) addProfileOption(profile, profile.pendingPassword, ', unconfirmed new password');
      });

      // Extension pages live in the same dropdown, below the profiles, instead of separate buttons
      const menuGroup = document.createElement('optgroup');
      menuGroup.label = 'Clio satellite';
      // The styled dropdown renders a <legend> as the group heading; a plain select uses the label
      const legend = document.createElement('legend');
      legend.textContent = 'Clio satellite';
      menuGroup.appendChild(legend);
      Object.entries(MENU_ACTIONS).forEach(([value, { text, icon }]) => {
        // Icons render only in the styled dropdown (appearance: base-select); a plain select shows the text
        const option = addOption(menuGroup, value, '');
        option.className = 'creatio-satelite-login-menu-option';
        const iconSpan = document.createElement('span');
        iconSpan.className = 'creatio-satelite-login-option-icon';
        iconSpan.setAttribute('aria-hidden', 'true');
        iconSpan.innerHTML = ICONS[icon];
        option.append(iconSpan, document.createTextNode(text));
      });
      profileSelect.appendChild(menuGroup);
      lastProfileOption = selectedProfileOption();

      // Restore last used profile for this URL
      chrome.storage.sync.get({ lastLoginProfiles: {} }, (result) => {
        const map = result.lastLoginProfiles;
        // Instead of full href, use origin for storage key
        const key = window.location.origin;
        const entry = map[key];
        const lastUser = typeof entry === 'string' ? entry : entry?.username;
        if (!lastUser) {
          autologinLog('autologin-skipped', { reason: 'no last used profile for this site', profiles: availableProfiles.length });
          return;
        }
        // The last used profile may have been deleted or no longer match this URL
        const lastOption = [...profileSelect.options].find(o => optionProfiles.get(o)?.profile.username === lastUser);
        if (!lastOption) {
          autologinLog('autologin-skipped', { reason: 'last used profile is not in the list for this site', profiles: availableProfiles.length });
          return;
        }
        // The common profile is often "last used" only because it was preselected before the site got its own
        if (!savedUrl(lastOption) && savedUrl(lastProfileOption)) {
          autologinLog('autologin-skipped', { reason: 'last used profile is a common one, but this site has its own', profiles: availableProfiles.length });
          return;
        }
        lastOption.selected = true;
        lastProfileOption = lastOption;

        if (!optionProfiles.get(lastOption)?.profile.autologin) {
          autologinLog('autologin-skipped', { reason: 'autologin is off for the last used profile' });
          return;
        }
        loadSiteApproval(() => {
          autologinLog('autologin-start', { formAttempts: waitForLoginElements.attempts });
          loginWithSelectedProfile('autologin');
        });
      });
    });


    // Icon-only button; the visible name comes from the tooltip and aria-label
    function createIconButton(classNames, iconKey, label) {
      const button = document.createElement('button');
      button.type = 'button';
      button.classList.add(...classNames);
      button.title = label;
      button.setAttribute('aria-label', label);
      const iconSpan = document.createElement('span');
      iconSpan.className = 'creatio-satelite-login-icon';
      iconSpan.setAttribute('aria-hidden', 'true');
      iconSpan.innerHTML = ICONS[iconKey];
      button.appendChild(iconSpan);
      return button;
    }

    function openExtensionPage(action) {
      try {
        chrome.runtime.sendMessage({ action });
      } catch {
        window.location.reload();
      }
    }

    // One compact row: profile selector (with the extension menu inside) and log in with it.
    // The extension is an add-on to the login form, so it takes one form row, not a block.
    const loginCaption = createIconButton(
      ['creatio-satelite', 'auto-login-button', 'login-with-profile-button'],
      'login',
      'Login with profile'
    );


    // Row width and height follow the native login button so it lines up with the form
    loginProfilesContainer.style.width = (loginButton.offsetWidth || 280) + 'px';
    loginProfilesContainer.style.setProperty('--csl-row-height', (loginButton.offsetHeight || 36) + 'px');
    loginProfilesContainer.appendChild(profileSelect);
    loginProfilesContainer.appendChild(loginCaption);

    // Insert container into the login form
    const passwordFieldRow = document.querySelector('#passwordEdit-wrap').parentElement;
    passwordFieldRow.parentElement.appendChild(loginProfilesContainer);

    // Save selected profile on login button click
    loginButton.addEventListener('click', (event) => {
      // Autologin follows this record, so a script of the page must not be able to create it
      if (!event.isTrusted && !extensionLoginRunning) return;
      const selectedUser = optionProfiles.get(lastProfileOption)?.profile.username;
      if (!selectedUser) return;
      chrome.storage.sync.get({ lastLoginProfiles: {} }, (result) => {
        const map = result.lastLoginProfiles;
        // Instead of full href, use origin for storage key
        const key = window.location.origin;
        map[key] = { username: selectedUser, timestamp: Date.now() };
        chrome.storage.sync.set({ lastLoginProfiles: map });
      });
    });

    // Tell the password panel (src/passwordPanel.js) which profile this login uses. Listens in the capture
    // phase, before Creatio handles the event and possibly clears the fields.
    const markLogin = () => rememberProfileLogin(profileSelect, usernameField.value, passwordField.value);
    loginButton.addEventListener('click', markLogin, true);
    [usernameField, passwordField].forEach(field => field.addEventListener('keydown', event => {
      if (event.key === 'Enter') markLogin();
    }, true));

    loadSiteApproval(() => {});
    registerLoginEvents(loginCaption);

    autologinLog('form-found', { formAttempts: waitForLoginElements.attempts, profileSelectorAdded: true });
  } else {
    // If elements aren't found yet, try again after a delay
    setTimeout(waitForLoginElements, 500);
  }
})();
