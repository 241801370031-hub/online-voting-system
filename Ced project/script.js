/* common utilities -------------------------------------------------- */
function goBack() {
    window.history.back();
}

function logout() {
    window.location.href = "login.html";
}

function cancelVote() {
    window.location.href = "login.html";
}

function proceedVote() {
    const checkbox = document.getElementById("agree");
    if (checkbox && !checkbox.checked) {
        alert("You must agree to the steps before proceeding.");
        return false;
    }
    return true; // page-level handlers may redirect themselves
}

/* form validation --------------------------------------------------- */
function validateForm() {
    // registration page handler
    if (document.getElementById("fname")) {
        const fields = ["fname", "lname", "gender", "dob", "phone", "email", "state", "pincode", "password", "confirmPassword"];
        for (let i = 0; i < fields.length; i++) {
            const el = document.getElementById(fields[i]);
            if (!el || el.value.trim() === "") {
                alert("All fields are required.");
                return false;
            }
        }

        const password = document.getElementById("password").value;
        const confirm = document.getElementById("confirmPassword").value;
        if (password.length < 6) {
            alert("Password must be at least 6 characters.");
            return false;
        }
        if (password !== confirm) {
            alert("Passwords do not match.");
            return false;
        }

        // prepare pending registration and OTP
        const pendingUser = {
            fname: document.getElementById("fname").value.trim(),
            lname: document.getElementById("lname").value.trim(),
            gender: document.getElementById("gender").value.trim(),
            dob: document.getElementById("dob").value.trim(),
            phone: document.getElementById("phone").value.trim(),
            email: document.getElementById("email").value.trim(),
            state: document.getElementById("state").value.trim(),
            pincode: document.getElementById("pincode").value.trim(),
            password: password
        };

        // check existing users
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        const exists = users.find(u => (u.email && u.email === pendingUser.email) || (u.phone && u.phone === pendingUser.phone));
        if (exists) {
            alert('An account with this email or phone already exists. Please log in.');
            return false;
        }

        // generate OTP and store pendingUser
        const otp = (Math.floor(1000 + Math.random() * 9000)).toString();
        pendingUser.otp = otp;
        localStorage.setItem('pendingUser', JSON.stringify(pendingUser));
        // demo: show OTP
        alert('OTP sent (demo): ' + otp);
        // redirect to instructions page after signup
        window.location.href = 'instructions.html';
        return false;
    }

    // forgot-password page handler
    if (document.getElementById("mail")) {
        const mail = document.getElementById("mail").value.trim();
        const otp = document.getElementById("otp").value.trim();
        if (mail === "") {
            alert("Please enter mail or number.");
            return false;
        }
        if (otp === "") {
            alert("Please enter OTP.");
            return false;
        }
        alert("Login Successful (Demo)");
        return false;
    }

    return true;
}

function resendOTP() {
    // resend pending-user OTP (demo)
    const pending = JSON.parse(localStorage.getItem('pendingUser') || 'null');
    if (!pending) {
        alert('No pending signup found. Please register first.');
        return;
    }
    // in real app we'd re-send; here we show the OTP for demo
    alert('New OTP sent (demo): ' + pending.otp);
}

function validateSignup() {
    const aadhaarEl = document.getElementById("aadhaar");
    const voteridEl = document.getElementById("voterid");
    const otpEl = document.getElementById("otp");

    const aadhaar = aadhaarEl ? aadhaarEl.value.trim() : "";
    const voterid = voteridEl ? voteridEl.value.trim() : "";
    const otp = otpEl ? otpEl.value.trim() : "";

    if (aadhaar.length !== 12 || isNaN(aadhaar)) {
        alert("Enter valid 12-digit Aadhaar number.");
        return false;
    }

    if (voterid === "") {
        alert("Enter Voter ID.");
        return false;
    }

    if (otp.length < 4) {
        alert("Enter valid OTP.");
        return false;
    }

    const pending = JSON.parse(localStorage.getItem('pendingUser') || 'null');
    if (!pending) {
        alert('No pending registration found. Please register first.');
        return false;
    }

    if (pending.otp !== otp) {
        alert('Invalid OTP.');
        return false;
    }

    // attach aadhaar / voterid
    pending.aadhaar = aadhaar;
    pending.voterid = voterid;

    // move pending into users list
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    users.push(pending);
    localStorage.setItem('users', JSON.stringify(users));
    localStorage.removeItem('pendingUser');
    // set current user
    localStorage.setItem('currentUser', pending.email || pending.phone);

    alert('Signup complete. Redirecting to dashboard.');
    window.location.href = 'dashboard.html';
    return false;
}

/* simple login -------------------------------------------------- */
function loginUser() {
    const idEl = document.getElementById('emailOrPhone');
    const pwEl = document.getElementById('loginPassword');
    if (!idEl || !pwEl) return;
    const id = idEl.value.trim();
    const pw = pwEl.value;
    if (!id || !pw) {
        alert('Enter both email/phone and password.');
        return;
    }
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const user = users.find(u => (u.email === id || u.phone === id) && u.password === pw);
    if (!user) {
        alert('Invalid credentials or user not registered.');
        return;
    }
    localStorage.setItem('currentUser', user.email || user.phone);
    alert('Login successful. Redirecting...');
    window.location.href = 'instructions.html';
}

function castVote(party) {
    if (confirm("Are you sure you want to vote for " + party + "?")) {
        alert("Vote Successfully Casted for " + party);
        // track which elections have been voted
        const electionType = localStorage.getItem('currentElection') || 'MLA';
        const votedElections = JSON.parse(localStorage.getItem('votedElections') || '[]');
        if (!votedElections.includes(electionType)) {
            votedElections.push(electionType);
        }
        localStorage.setItem('votedElections', JSON.stringify(votedElections));
        // update party counts
        const counts = JSON.parse(localStorage.getItem('partyCounts') || '{}');
        counts[party] = (counts[party] || 0) + 1;
        localStorage.setItem('partyCounts', JSON.stringify(counts));
        // update state counts
        const state = localStorage.getItem('currentState') || 'Unknown';
        const stateCounts = JSON.parse(localStorage.getItem('stateCounts') || '{}');
        stateCounts[state] = (stateCounts[state] || 0) + 1;
        localStorage.setItem('stateCounts', JSON.stringify(stateCounts));
        // update total votes
        const total = parseInt(localStorage.getItem('totalVotes') || '0', 10) + 1;
        localStorage.setItem('totalVotes', total.toString());
        // append to vote history (timestamp)
        const history = JSON.parse(localStorage.getItem('voteHistory') || '[]');
        history.push({ t: Date.now(), total: total });
        localStorage.setItem('voteHistory', JSON.stringify(history));
        window.location.href = "poll-history.html";
    }
}

// admin login handler (restricted to allowed admins)
function getAdminList() {
    // default set of allowed credentials; only these accounts can log in
    const defaultAdmins = [
        { id: 'admin', pw: 'admin123' },
        { id: 'superuser', pw: 'su456' }
    ];
    const stored = JSON.parse(localStorage.getItem('admins') || 'null');
    if (stored && Array.isArray(stored)) {
        return stored;
    }
    // initialize storage with default list for first run
    localStorage.setItem('admins', JSON.stringify(defaultAdmins));
    return defaultAdmins;
}

function adminLogin() {
    const id = document.getElementById('adminId')?.value.trim();
    const pw = document.getElementById('adminPassword')?.value;
    const admins = getAdminList();
    const match = admins.find(a => a.id === id && a.pw === pw);
    if (match) {
        window.location.href = 'admin-dashboard.html';
    } else {
        alert('Invalid admin credentials or you are not authorized.');
    }
}

function enableEdit() {
    const inputs = document.querySelectorAll("#profileForm input");
    inputs.forEach(input => {
        input.disabled = false;
    });
    alert("You can now edit your profile.");
}

/* navigation helpers ------------------------------------------------ */
function goHome() {
    window.location.href = "dashboard.html";
}

function goElection() {
    window.location.href = "election.html";
}

function goProfile() {
    window.location.href = "profile.html";
}

function goVoting() {
    window.location.href = "election.html";
}

/* otp page ---------------------------------------------------------- */

/* election page helpers */
function populateDistricts() {
    const state = document.getElementById("state");
    const district = document.getElementById("district");
    if (!state || !district) return;
    const sVal = state.value;

    // clear existing options
    district.innerHTML = '<option value="">Select District</option>';

    let options = [];
    if (sVal === "Telangana") {
        options = ["Hyderabad", "Warangal"];
    } else if (sVal === "Andhra Pradesh") {
        options = ["Visakhapatnam", "Vizianagaram"];
    } else if (sVal === "Karnataka") {
        options = ["Bangalore", "Mysore"];
    }

    options.forEach(o => {
        const opt = document.createElement("option");
        opt.value = o;
        opt.textContent = o;
        district.appendChild(opt);
    });
}

function showElection() {
    const state = document.getElementById("state");
    const district = document.getElementById("district");
    if (!state || !district) return;
    const sVal = state.value;
    const dVal = district.value;
    if (sVal === "" || dVal === "") {
        alert("Please select both state and district.");
        return;
    }
    // save location for voting
    localStorage.setItem('currentState', sVal);
    localStorage.setItem('currentDistrict', dVal);
    // simply reveal election options below location card
    const section = document.getElementById("electionSection");
    if (section) {
        section.style.display = "block";
        const list = document.getElementById('electionsList');
        if (list) list.style.display = 'block';
        section.scrollIntoView({behavior: 'smooth'});
    }
}

// called when user picks one of the card buttons
function selectElection(type) {
    localStorage.setItem('currentElection', type);
    window.location.href = 'vote.html';
}

// old individual vote handlers are replaced by unified logic
// function voteMLA() { ... }
// function voteMP() { ... }

function proceedVoteType() {
    const chk = document.getElementById('mlaPermission');
    if (!chk || !chk.checked) {
        alert('You must confirm that you have permission to vote for MLA.');
        return;
    }
    const selected = document.querySelector('input[name="electionType"]:checked');
    if (!selected) {
        alert('Please choose MLA or MP before proceeding.');
        return;
    }
    // store type so vote page can adjust if needed
    localStorage.setItem('currentElection', selected.value);
    window.location.href = "vote.html";
}

// helper to toggle visibility of password fields
function togglePassword(inputId, iconEl) {
    const inp = document.getElementById(inputId);
    if (!inp) return;
    if (inp.type === 'password') {
        inp.type = 'text';
        iconEl.textContent = '🤨';
    } else {
        inp.type = 'password';
        iconEl.textContent = '😎';
    }
}
/* admin dashboard helpers ------------------------------------------------ */
function updateAdminData() {
    const counts = JSON.parse(localStorage.getItem('partyCounts') || '{}');
    const total = parseInt(localStorage.getItem('totalVotes') || '0', 10);
    const totalEl = document.getElementById('totalVotes');
    if (totalEl) totalEl.textContent = total;

    // calculate candidate count and avg votes
    const candidateCount = Object.keys(counts).length;
    const avg = candidateCount > 0 ? Math.round(total / candidateCount) : 0;
    const candEl = document.getElementById('candidateCount');
    if (candEl) candEl.textContent = candidateCount;
    const avgEl = document.getElementById('avgVotes');
    if (avgEl) avgEl.textContent = avg;

    // turnout using registered users
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const turnout = users.length > 0 ? ((total / users.length) * 100).toFixed(1) + '%' : '0%';
    const turnEl = document.getElementById('turnout');
    if (turnEl) turnEl.textContent = turnout;

    // populate party table
    const tbody = document.getElementById('partyTableBody');
    if (tbody) {
        tbody.innerHTML = '';
        const entries = Object.entries(counts);
        entries.sort((a, b) => b[1] - a[1]);
        entries.forEach(([party, cnt], idx) => {
            const share = total > 0 ? ((cnt / total * 100).toFixed(1)) + '%' : '0%';
            const tr = document.createElement('tr');
            tr.innerHTML = `<td>#${idx + 1}</td><td>${party}</td><td>${cnt}</td><td>${share}</td>`;
            tbody.appendChild(tr);
        });
    }

    // update state chart (outside table loop)
    const stateCounts = JSON.parse(localStorage.getItem('stateCounts') || '{}');
    let stateLabels = Object.keys(stateCounts);
    let stateData = stateLabels.map(s => stateCounts[s]);
    // placeholder if no data
    if (stateLabels.length === 0) {
        stateLabels = ['No votes'];
        stateData = [0];
    }
    const ctx3 = document.getElementById('stateChart')?.getContext('2d');
    if (ctx3) {
        if (!window.stateChartInstance) {
            window.stateChartInstance = new Chart(ctx3, {
                type: 'bar',
                data: { labels: stateLabels, datasets: [{ label: 'State Votes', backgroundColor: '#7b68ee', data: stateData }] }
            });
        } else {
            window.stateChartInstance.data.labels = stateLabels;
            window.stateChartInstance.data.datasets[0].data = stateData;
            window.stateChartInstance.update();
        }
    }
    // trend over time using voteHistory
    const history = JSON.parse(localStorage.getItem('voteHistory') || '[]');
    const ctx4 = document.getElementById('trendChart')?.getContext('2d');
    if (ctx4) {
        if (!window.trendChartInstance) {
            let times = history.map(h => new Date(h.t).toLocaleTimeString());
            let totals = history.map(h => h.total);
            if (times.length === 0) {
                times = ['No data'];
                totals = [0];
            }
            window.trendChartInstance = new Chart(ctx4, {
                type: 'line',
                data: { labels: times, datasets: [{ label: 'Total Votes', borderColor: '#6a11cb', fill: false, data: totals }] }
            });
        } else {
            const times = history.map(h => new Date(h.t).toLocaleTimeString());
            const totals = history.map(h => h.total);
            window.trendChartInstance.data.labels = times.length?times:['No data'];
            window.trendChartInstance.data.datasets[0].data = totals.length?totals:[0];
            window.trendChartInstance.update();
        }
    }
}


function autoRefresh() {
    // destroy existing chart instances to avoid duplicate renderings
    if (window.trendChartInstance) {
        window.trendChartInstance.destroy();
        window.trendChartInstance = null;
    }
    if (window.stateChartInstance) {
        window.stateChartInstance.destroy();
        window.stateChartInstance = null;
    }
    updateAdminData();
}

window.addEventListener('DOMContentLoaded', function () {
    // attach listener for election type enabling (earlier code)
    document.querySelectorAll('input[name="electionType"]').forEach(r => {
        r.addEventListener('change', function () {
            document.getElementById('proceedVote').disabled = false;
        });
    });
    // update metrics if admin page
    if (document.getElementById('totalVotes')) {
        updateAdminData();
    }
});
// add listener to enable vote button when type chosen
window.addEventListener('DOMContentLoaded', function() {
    document.querySelectorAll('input[name="electionType"]').forEach(r => {
        r.addEventListener('change', function() {
            document.getElementById('proceedVote').disabled = false;
        });
    });
});

function voteMP() {
    window.location.href = "mp_vote.html";
}

// initialize state/district linkage when page loads
window.addEventListener('DOMContentLoaded', function() {
    // populate based on any preselected state (usually none)
    populateDistricts();
});

/* otp page ---------------------------------------------------------- */
let generatedOTP = "1234";  // demo otp (fallback)
function verifyOTP(){
    const enteredEl = document.getElementById("otp");
    if (!enteredEl) return;
    const entered = enteredEl.value.trim();

    // prefer pending signup OTP if present
    const pending = JSON.parse(localStorage.getItem('pendingUser') || 'null');
    if (pending && pending.otp) {
        if (entered === pending.otp) {
            // complete signup
            const users = JSON.parse(localStorage.getItem('users') || '[]');
            users.push(pending);
            localStorage.setItem('users', JSON.stringify(users));
            localStorage.removeItem('pendingUser');
            localStorage.setItem('currentUser', pending.email || pending.phone);
            alert('OTP verified. Redirecting to dashboard.');
            window.location.href = 'dashboard.html';
            return;
        } else {
            alert('Invalid OTP.');
            return;
        }
    }

    // fallback demo OTP
    if (entered === generatedOTP) {
        alert('OTP Verified Successfully');
        window.location.href = 'dashboard.html';
    } else {
        alert('Invalid OTP');
    }
}

/* dashboard utilities --------------------------------------------- */
function voteNow() {
    alert("Redirecting to voting page...");
    // window.location.href = "vote.html";
}

/* countdown timer - used on several pages */
function startCountdown(targetDate) {
    const electionDate = targetDate ? new Date(targetDate).getTime() : new Date("March 30, 2026 00:00:00").getTime();
    const interval = setInterval(function () {
        const now = new Date().getTime();
        const distance = electionDate - now;
        if (distance < 0) {
            clearInterval(interval);
            return;
        }
        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);

        if (document.getElementById("days")) document.getElementById("days").innerHTML = days;
        if (document.getElementById("hours")) document.getElementById("hours").innerHTML = hours;
        if (document.getElementById("minutes")) document.getElementById("minutes").innerHTML = minutes;
        if (document.getElementById("seconds")) document.getElementById("seconds").innerHTML = seconds;
    }, 1000);
}

/* poll-history / admin utilities ----------------------------------- */
// (autoRefresh defined earlier with proper behaviour)
/* chart initialization -------------------------------------------------- */
function initCharts() {
    if (typeof Chart === 'undefined') return;

    // result page charts
    if (document.getElementById("barChart") && document.getElementById("pieChart")) {
        new Chart(document.getElementById("barChart"), {
            type: 'bar',
            data: {
                labels: ["TDP", "YSR", "INC", "JSP", "NOTA"],
                datasets: [{
                    label: "Votes",
                    data: [3450, 2890, 2760, 2250, 1250],
                    backgroundColor: ["yellow","purple","orange","red","black"]
                }]
            }
        });

        new Chart(document.getElementById("pieChart"), {
            type: 'pie',
            data: {
                labels: ["TDP","JSP","INC","YSR","NOTA"],
                datasets: [{
                    data: [27.7,24.4,20.2,18.5,9.2],
                    backgroundColor:["yellow","red","orange","purple","black"]
                }]
            }
        });
    }

    // admin page charts
    if (document.getElementById("lineChart") && document.getElementById("totalVotes")) {
        new Chart(document.getElementById("lineChart"), {
            type: 'line',
            data: {
                labels: ["10:00","11:00","12:00","1:00","2:30","4:30"],
                datasets: [{
                    label: "Votes",
                    data: [2000,5000,7000,12000,18000,35000],
                    borderColor: "black",
                    fill:false
                }]
            }
        });

        new Chart(document.getElementById("barChart"), {
            type: 'bar',
            data: {
                labels: ["AP","TS"],
                datasets: [{
                    label:"Votes",
                    data:[28000,32000],
                    backgroundColor:["blue","red"]
                }]
            }
        });
    }
}

/* run page-specific initialization */
document.addEventListener('DOMContentLoaded', function(){
    startCountdown();
    initCharts();
});
