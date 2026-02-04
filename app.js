// 1.Function to save successfull searches to local storage

const saveToLocalStorage = (userObj) => {
  let history = JSON.parse(localStorage.getItem('searchHistory')) || [];

  // Remove if already there, then add to front (avoids duplicates)
  history  = history.filter(item => item.login !== userObj.login);
  history.unshift(userObj);
  
  //Keep only last 6 searches
  history = history.slice(0,6);

  localStorage.setItem('searchHistory', JSON.stringify(history));
  renderHistory();
  renderCarousel();
  
}

// 2. Function to render chips to the screen 

const renderHistory = () =>{
  const history = JSON.parse(localStorage.getItem('searchHistory')) || [];
  const container = document.querySelector('#recent-searches');
  const box = document.querySelector('#recent-box');

  if(history.length === 0){
    box.style.display = 'none';
    return;
  } 
  box.style.display = 'flex';
  container.innerHTML = history.map(user => 
    `<span class="search-chip" onclick="autoSearch('${user.login}')">${user.login}</span>`
  ).join('');

};

// 2.5 Function to render carousel items

const renderCarousel = () => {
  const history =JSON.parse(localStorage.getItem('searchHistory')) || [];
  const track = document.querySelector('#carousel-track');
  const section = document.querySelector('#carousel-section');
  
  if(history.length === 0){
    // hide the whole area if empty
    if(section) section.style.display = 'none';
    return;
  }

   if(section) section.parentElement.style.display = 'block';
  track.innerHTML = history.map(user => 
    `<div class="mini-card" onclick = "autoSearch('${user.login}')">
    <img src="${user.avatar_url}" alt="${user.login}'s avatar" class="carousel-avatar">
    <p class="carousel-username">${user.login}</p>
    </div>`
  ).join('');
};

  
// 3.function to auto fill input and trigger search

window.autoSearch = (username) => {
  document.querySelector("#github-username").value = username;
  getProCard();// trigger search
}

// 4.Clear history function

const handleClear = () => {
  localStorage.removeItem('searchHistory');
  renderHistory();
  renderCarousel(); 
};
renderHistory();// initial render on page load


const searchBtn = document.querySelector("#search-btn");
const card = document.querySelector("#profile-card");


const getProCard = async () => {
const username = document.querySelector("#github-username").value;

if(!username) return;

// 1. Reset the card animation state if it's already visible
    card.classList.remove('active');

//  START LOADING STATE
      const originalBtnText = searchBtn.innerHTML;
      searchBtn.innerHTML = '<div class="spinner"></div>';
      searchBtn.disabled = true;

  try {
    //1.Fetch User data
    const userRes = await fetch(`https://api.github.com/users/${username}`);
    if(!userRes.ok) throw new Error("User not found!");
    const userData = await userRes.json();

    saveToLocalStorage(userData);

    const repoRes = await fetch(`https://api.github.com/users/${username}/repos`);
    const reposData = await repoRes.json();

    document.querySelector("#card-name").textContent = userData.name || userData.login;
    document.querySelector("#avatar").src = userData.avatar_url; 
    document.querySelector("#followers-count").textContent = userData.followers;
    document.querySelector("#repos-count").textContent = userData.public_repos;
    
    // Setup the link
    const profileLink = document.querySelector("#profile-link");
    profileLink.href = userData.html_url;


    if(reposData.length > 0 ){
      document.querySelector("#card-repo").textContent = `Latest projects: ${reposData[0].name}`;
    } else {
      document.querySelector("#card-repo").textContent = "No pubilc repos!"
    }

    // show the card
    card.style.display = 'flex';
    
    // 2. A tiny delay (10ms) allows the "display: flex" to settle 
    // so the transition can actually animate

    // setTimeout(() => {
    //   card.classList.add('active');
    // },10);
    
    // Wait for one 'frame' so the browser realizes the card is flex, 
        // then add the active class to trigger the CSS transition
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                card.classList.add('active');
            });
        });
        
  } catch (err) {
    console.error("Something went wrong!");
    card.classList.remove('active');
    setTimeout(() => { card.style.display = 'none'; }, 500);
  } finally {
    // 3. STOP LOADING STATE (Runs regardless of success or error)
    searchBtn.innerHTML = originalBtnText;
    searchBtn.disabled = false;
  }

}

searchBtn.addEventListener('click',getProCard);

document.querySelector("#clear-history").addEventListener('click',handleClear) 
