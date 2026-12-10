(function () {
  var drawer = document.getElementById('medconnect-drawer');
  var openBtn = document.getElementById('drawer-open-btn');
  var closeBtn = document.getElementById('drawer-close-btn');

  function openDrawer() {
    if (!drawer) return;
    if (typeof drawer.showModal === 'function') {
      if (!drawer.open) drawer.showModal();
    } else {
      drawer.setAttribute('open', '');
    }
    if (openBtn) openBtn.setAttribute('aria-expanded', 'true');
  }

  function closeDrawer() {
    if (!drawer) return;
    if (typeof drawer.close === 'function') {
      if (drawer.open) drawer.close();
    } else {
      drawer.removeAttribute('open');
    }
    if (openBtn) openBtn.setAttribute('aria-expanded', 'false');
  }

  if (openBtn) openBtn.addEventListener('click', openDrawer);
  if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
  if (drawer) {
    drawer.addEventListener('click', function (event) {
      if (event.target === drawer) closeDrawer();
    });
    drawer.addEventListener('close', function () {
      if (openBtn) openBtn.setAttribute('aria-expanded', 'false');
    });
  }

  var chatHistory = document.getElementById('chat-history');
  var chatForm = document.getElementById('chat-input-form');
  var chatInput = document.getElementById('chat-message-input');
  var clearBtn = document.getElementById('clear-chat-btn');
  var chips = Array.prototype.slice.call(document.querySelectorAll('.suggestion-chip'));

  // ---------- Chatbot rules ----------
  // Crisis and emergency words are always checked first
  var crisisWords = ['suicide', 'suicidal', 'kill myself', 'end my life', 'want to die', 'self harm', 'hurt myself'];
  var emergencyWords = ['chest pain', 'heart attack', 'stroke', "can't breathe", 'cant breathe', 'cannot breathe',
    'not breathing', 'difficulty breathing', 'unconscious', 'fainted', 'severe bleeding', 'heavy bleeding',
    'seizure', 'poison', 'poisoned', 'overdose'];

  // To teach the bot something new, add one more { words, reply } line
  var topics = [
    { words: ['doctor', 'doctors'], reply: 'For a health concern, visit a nearby clinic or hospital and start with a general physician, who can refer you to a specialist.' },
    { words: ['caretaker', 'caretakers', 'caregiver'], reply: 'Open the menu and choose Caretaker to look for home care support.' },
    { words: ['job', 'jobs', 'career'], reply: 'Open the menu and choose Job Portal to look for healthcare jobs.' },
    { words: ['equipment', 'wheelchair', 'walker', 'thermometer', 'bp monitor'], reply: 'It depends on the need. Common home items are a thermometer, BP monitor and first-aid kit. Ask your doctor first, then check the Shop in the menu.' },
    { words: ['medicine', 'medicines', 'pharmacy'], reply: 'Check the Shop in the menu, or visit a licensed pharmacy. Take prescription medicines only as your doctor advises.' },
    { words: ['fever'], reply: 'Rest, drink plenty of fluids and check your temperature. See a doctor if it is 103°F (39.4°C) or higher, lasts more than 3 days, or comes with a rash, confusion or a stiff neck. For babies, see a doctor early.' },
    { words: ['cold', 'cough', 'sore throat'], reply: 'Rest, drink warm fluids and try salt-water gargles for a sore throat. See a doctor if you have trouble breathing or it lasts more than 10 days.' },
    { words: ['headache'], reply: 'Rest, drink water and take a break from screens. A sudden, very severe headache, or one with weakness or confusion, is an emergency: call 108.' },
    { words: ['diet', 'food', 'eat', 'nutrition'], reply: 'Fill half your plate with vegetables and fruit, add protein (dal, eggs, curd, fish or chicken), choose whole grains and limit sugary and fried food.' },
    { words: ['exercise', 'exercises', 'workout', 'fitness', 'walk', 'walking', 'yoga'], reply: 'Most adults should aim for about 150 minutes of moderate activity a week, such as brisk walking, plus strength exercises on 2 days.' },
    { words: ['sleep', 'insomnia'], reply: 'Most adults need 7 to 9 hours. Keep a fixed bedtime and avoid screens and caffeine close to bedtime.' },
    { words: ['water', 'hydration', 'thirsty'], reply: 'Sip water through the day, more in hot weather or when exercising. If a doctor has limited your fluids, follow their advice.' },
    { words: ['hi', 'hello', 'hey'], reply: 'Hello! Ask me about diet, exercise, sleep, water or MedConnect services.' }
  ];

  // Matches whole words only, so "hi" does not match "this"
  function hasWord(text, word) {
    return new RegExp('\\b' + word + '\\b').test(text);
  }

  function getReply(question) {
    var text = question.toLowerCase().replace(/’/g, "'").replace(/-/g, ' ');
    function found(word) { return hasWord(text, word); }

    if (crisisWords.some(found)) {
      return { emergency: true, text: "I'm really sorry you're going through this. Please call Tele-MANAS on 14416 (India, free) or 112 now, and tell someone near you so you are not alone." };
    }
    if (emergencyWords.some(found)) {
      return { emergency: true, text: '🚨 This may be an emergency. Call 108 (ambulance) or 112 now, or go to the nearest hospital. Do not wait for a chatbot.' };
    }
    var topic = topics.filter(function (t) { return t.words.some(found); })[0];
    return { emergency: false, text: topic ? topic.reply : "Sorry, I don't know that yet. Try asking about diet, exercise, sleep, water or MedConnect services. For health concerns, please see a doctor." };
  }

  // Sends the question to the Python backend and returns its reply
  function askBackend(question) {
    return fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: question })
    }).then(function (response) {
      if (!response.ok) throw new Error('Server error');
      return response.json();
    }).then(function (data) { return data.reply; });
  }

  function appendExchange(questionText) {
    if (!chatHistory || !questionText) return;

    var userRow = document.createElement('div');
    userRow.className = 'flex items-start justify-end gap-3';
    userRow.innerHTML = '<div class="flex flex-col items-end gap-1.5 max-w-xl"><div class="p-4 rounded-xl rounded-tr-sm bg-light-primary text-light-on-primary shadow-sm"><p class="font-body text-body-md"></p></div><span class="font-label text-label-sm text-light-outline px-1">You</span></div>';
    userRow.querySelector('p').textContent = questionText;
    chatHistory.appendChild(userRow);

    var aiRow = document.createElement('div');
    aiRow.className = 'flex items-start gap-3 max-w-2xl';
    aiRow.innerHTML = '<img src="https://lh3.googleusercontent.com/aida/ALJJyrB_hST-oCYZP9py54TxZJRNvn-pmVP9gT8vXBFgbVBsMnVYcr5RHZJRPgvkiPSogrfoDM7fy9FyeyFWZMfJxkZwQyE4Ukq0Wsm7rK-tccEXIoehYyFVTXJa8nwqewaBZQPS5D2taSXGGClEzCMHiEQL0THfQOUQWckphckQ9Q9N4Xu1c3DLbRCW2hjEtxWEzqTXj3rwewvevzqkSfGVkxP1Vjflnpx2BJt4S7tUkRyW_0nvvUec_pgayNK0hbA" alt="MedConnect AI" class="w-8 h-8 rounded-full object-cover border border-light-outline-variant shrink-0 mt-1"><div class="flex flex-col gap-1.5"><div class="p-4 rounded-xl rounded-tl-sm bg-light-surface-container-low border border-light-outline-variant text-navy"><p class="font-body text-body-md"></p></div><span class="font-label text-label-sm text-light-outline px-1">MedConnect AI</span></div>';
    var reply = getReply(questionText);
    var answer = aiRow.querySelector('p');
    if (reply.emergency) {
      // Emergencies are answered instantly, without waiting for the server
      answer.textContent = reply.text;
      answer.parentElement.className = 'p-4 rounded-xl rounded-tl-sm bg-emergency-container border-2 border-emergency text-on-emergency-container';
    } else {
      answer.textContent = 'Typing...';
      askBackend(questionText)
        .then(function (text) { answer.textContent = text; })
        .catch(function () { answer.textContent = reply.text; }) // server off: use the built-in answer
        .then(function () { aiRow.scrollIntoView({ block: 'nearest' }); });
    }
    chatHistory.appendChild(aiRow);
    aiRow.scrollIntoView({ block: 'nearest' });
  }

  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      var label = chip.querySelector('span:last-child');
      if (label) appendExchange(label.textContent);
    });
  });

  if (chatForm) {
    chatForm.addEventListener('submit', function (event) {
      event.preventDefault();
      if (!chatInput) return;
      var val = chatInput.value.trim();
      if (!val) return;
      appendExchange(val);
      chatInput.value = '';
    });
  }

  if (clearBtn && chatHistory) {
    clearBtn.addEventListener('click', function () {
      while (chatHistory.children.length > 2) {
        chatHistory.removeChild(chatHistory.lastElementChild);
      }
    });
  }
})();