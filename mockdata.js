const MockData = (() => {
  const firstNames = [
    "Aarav", "Vivaan", "Aditya", "Vihaan", "Arjun",
    "Reyansh", "Sai", "Arnav", "Dhruv", "Kabir",
    "Ananya", "Isha", "Saanvi", "Aanya", "Priya",
    "Riya", "Neha", "Kavya", "Meera", "Tara",
    "James", "Emma", "Liam", "Olivia", "Noah",
    "Sophia", "Lucas", "Mia", "Ethan", "Charlotte"
  ];

  const middleNames = [
    "Kumar", "Raj", "Devi", "Lal", "Nath",
    "Prasad", "Chandra", "Mohan", "Ram", "Bala",
    "James", "Marie", "Lee", "Ann", "Ray",
    "Grace", "Scott", "Rose", "Jay", "Quinn"
  ];

  const lastNames = [
    "Sharma", "Patel", "Singh", "Kumar", "Gupta",
    "Mehta", "Joshi", "Verma", "Chopra", "Reddy",
    "Smith", "Johnson", "Williams", "Brown", "Jones",
    "Garcia", "Miller", "Davis", "Wilson", "Taylor"
  ];

  const domains = [
    "gmail.com", "yahoo.com", "outlook.com", "proton.me",
    "hotmail.com", "icloud.com", "mail.com"
  ];

  const companies = [
    "TechNova Solutions", "CloudPeak Inc", "DataStream Labs",
    "PixelForge Studio", "NexGen Systems", "Bright Ideas Co",
    "Summit Digital", "CoreAxis Technologies", "Velora Designs",
    "SparkLine Analytics"
  ];

  const jobTitles = [
    "Software Engineer", "Product Manager", "UX Designer",
    "Data Analyst", "Marketing Manager", "DevOps Engineer",
    "Frontend Developer", "Backend Developer", "Full Stack Developer",
    "Project Manager", "Business Analyst", "QA Engineer"
  ];

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  // ===== Geographic data: Australia only =====
  const postcodes = [
    "2259", "2264", "2500", "2528", "2574",
    "2250", "2260", "2311", "2527", "2536", "2575", "2753", "2756", "2773",
    "3211", "3235", "3240", "3328", "3330", "3340", "3342",
    "3097", "3139", "3233", "3236", "3241", "3329", "3334", "3341", "3345", "3430", "3809", "3912", "3978",
    "4019", "4025", "4037", "4074", "4076", "4207", "4300", "4303", "4500", "4508", "4514", "4517", "4521", "4550", "4553", "4564", "4571",
    "4124", "4125", "4133", "4183", "4280", "4306", "4507", "4552", "4563", "4570", "4580",
    "6000", "6050", "6090", "6208", "6214", "6556",
    "5000", "5173", "5231", "5240", "5351", "5950",
    "7000", "7004", "7030", "7140", "7170"
  ];

  const ausStates = [
    {
      name: "New South Wales",
      cities: ["Sydney", "Newcastle", "Wollongong", "Central Coast", "Parramatta"],
      streets: ["123 George Street", "456 Pitt Street", "789 Crown Road", "42 Bondi Road"]
    },
    {
      name: "Victoria",
      cities: ["Melbourne", "Geelong", "Ballarat", "Bendigo", "Frankston"],
      streets: ["123 Collins Street", "456 Flinders Lane", "789 Bourke Street", "42 Chapel Street"]
    },
    {
      name: "Queensland",
      cities: ["Brisbane", "Gold Coast", "Cairns", "Townsville", "Sunshine Coast"],
      streets: ["123 Queen Street", "456 Albert Road", "789 Ann Street", "42 Eagle Street"]
    },
    {
      name: "Western Australia",
      cities: ["Perth", "Fremantle", "Mandurah", "Bunbury", "Geraldton"],
      streets: ["123 St Georges Terrace", "456 Hay Street", "789 Murray Street", "42 Beaufort Street"]
    },
    {
      name: "South Australia",
      cities: ["Adelaide", "Mount Gambier", "Gawler", "Victor Harbor", "Murray Bridge"],
      streets: ["123 Rundle Mall", "456 King William Street", "789 North Terrace", "42 Hindley Street"]
    },
    {
      name: "Tasmania",
      cities: ["Hobart", "Launceston", "Devonport", "Burnie", "Kingston"],
      streets: ["123 Elizabeth Street", "456 Liverpool Street", "789 Sandy Bay Road", "42 Salamanca Place"]
    }
  ];

  function generatePhone() {
    return "0" + randInt(400, 499) + String(randInt(0, 999)).padStart(3, "0") + String(randInt(0, 999)).padStart(3, "0");
  }

  function generateProfile() {
    const firstName = pick(firstNames);
    const middleName = pick(middleNames);
    const lastName = pick(lastNames);
    const domain = pick(domains);
    const emailPrefix = firstName.toLowerCase() + "." + lastName.toLowerCase() + randInt(1, 99);
    const username = firstName.toLowerCase() + lastName.toLowerCase() + randInt(10, 999);

    const stateData = pick(ausStates);
    const city = pick(stateData.cities);
    const street = pick(stateData.streets);

    return {
      firstName: firstName,
      middleName: middleName,
      lastName: lastName,
      fullName: firstName + " " + middleName + " " + lastName,
      email: emailPrefix + "@" + domain,
      phone: generatePhone(),
      username: username,
      password: "Mock@" + randInt(1000, 9999) + "Pass!",
      age: randInt(18, 65),
      dob: randInt(1960, 2005) + "-" + String(randInt(1, 12)).padStart(2, "0") + "-" + String(randInt(1, 28)).padStart(2, "0"),
      street: street,
      city: city,
      state: stateData.name,
      country: "Australia",
      zip: pick(postcodes),
      company: pick(companies),
      jobTitle: pick(jobTitles),
      website: "https://" + firstName.toLowerCase() + lastName.toLowerCase() + ".dev",
      bio: "Hi, I'm " + firstName + ". I'm a " + pick(jobTitles) + " based in " + city + ".",
    };
  }

  const fieldPatterns = {
    firstName: /first.?name|f(?:ir)?st.?n|fname|frstname|given.?name|first\b/i,
    middleName: /middle.?(?:name|init|n\b)|mname|middle_i/i,
    lastName: /last.?name|l(?:a)?st.?n|lname|lstname|surname|family.?name|last\b/i,
    fullName: /\bname\b|full.?name|your.?name|display.?name/i,
    email: /email|e-mail|mail/i,
    phone: /phone|tel|mobile|cell|contact.?number/i,
    username: /user.?name|login|handle|nick/i,
    password: /pass|pwd|secret/i,
    age: /\bage\b/i,
    dob: /birth|dob|date.?of.?birth|birthday/i,
    zip: /zip|postal|pin.?code|post.?code|pcode/i,
    city: /city|town|locality/i,
    state: /state|province|region/i,
    country: /country|nation/i,
    street: /street|address|addr|line.?1|address.?1/i,
    company: /company|org|employer|business/i,
    jobTitle: /job|title|position|role|occupation|designation/i,
    website: /website|url|homepage|blog|portfolio/i,
    bio: /bio|about|description|summary|intro/i,
  };

  function detectFieldType(input) {
    const type = (input.type || "").toLowerCase();
    const name = (input.name || "").toLowerCase();
    const id = (input.id || "").toLowerCase();
    const placeholder = (input.placeholder || "").toLowerCase();
    const autocomplete = (input.getAttribute("autocomplete") || "").toLowerCase();
    const ariaLabel = (input.getAttribute("aria-label") || "").toLowerCase();

    const label = _getLabelText(input).toLowerCase();
    const combined = `${name} ${id} ${placeholder} ${autocomplete} ${ariaLabel} ${label}`;

    if (type === "email") return "email";
    if (type === "tel") return "phone";
    if (type === "url") return "website";
    if (type === "password") return "password";
    if (type === "number" && /age/i.test(combined)) return "age";
    if (type === "date" || /birth|dob/i.test(combined)) return "dob";

    for (const [field, pattern] of Object.entries(fieldPatterns)) {
      if (pattern.test(combined)) return field;
    }

    return null;
  }

  function _getLabelText(input) {
    if (input.id) {
      const label = document.querySelector(`label[for="${input.id}"]`);
      if (label) return label.textContent.trim();
    }

    const parentLabel = input.closest("label");
    if (parentLabel) return parentLabel.textContent.trim();

    const container = input.parentElement;
    if (container) {
      const prev = container.previousElementSibling;
      if (prev) {
        const txt = prev.textContent.trim();
        if (txt.length > 0 && txt.length < 60) return txt;
      }
    }

    const row = input.closest(
      ".row, .form-group, .form-field, .field, [class*=form], tr, li, .input-group"
    );
    if (row) {
      const candidates = row.querySelectorAll(
        "label, .label, [class*=label], th, dt, legend, span, div"
      );
      for (const el of candidates) {
        if (el.contains(input)) continue;
        const txt = el.textContent.trim();
        if (txt.length > 0 && txt.length < 60) return txt;
      }
    }

    return "";
  }

  return { generateProfile, detectFieldType };
})();
