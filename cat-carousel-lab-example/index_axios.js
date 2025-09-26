import { appendCarousel, clear, createCarouselItem, start } from "./Carousel.js";

// Step 0: Store your API key here for reference and easy access.
const API_KEY = "live_lav736ue03UnuYN3znTOqJq6HH41uQbBoM37QyuTMgCuTsb6XyFOyjNYEI5V6Vhg";

// import axios from "axios";

// Axios setup
axios.defaults.baseURL = "https://api.thecatapi.com/v1";
axios.defaults.headers.common["x-api-key"] = API_KEY;



// The breed selection input element.
const breedSelect = document.getElementById("breedSelect");
// The information section div element.
const infoDump = document.getElementById("infoDump");
// The progress bar div element.
const progressBar = document.getElementById("progressBar");
// The get favourites button element.
const getFavouritesBtn = document.getElementById("getFavouritesBtn");

/**
 * 3. Fork your own sandbox, creating a new one named "JavaScript Axios Lab."
 */
/**
 * 4. Change all of your fetch() functions to axios!
 * - axios has already been imported for you within index.js.
 * - If you've done everything correctly up to this point, this should be simple.
 * - If it is not simple, take a moment to re-evaluate your original code.
 * - Hint: Axios has the ability to set default headers. Use this to your advantage
 *   by setting a default header with your API key so that you do not have to
 *   send it manually with all of your requests! You can also set a default base URL!
 */
 async function initialLoad() {
  try {
    // const response = await fetch("https://api.thecatapi.com/v1/breeds"); //fetch
    const response = await axios.get("/breeds");
    const breeds = response.data;

    breeds.forEach((breed) => {
      const option = document.createElement("option");
      option.value = breed.id;
      option.textContent = breed.name;
      breedSelect.appendChild(option);
    });
    // Load the first breed on initial load
    handleBreedSelect(breeds[0].id);
  } catch (error) {
    console.error("Error fetching breed list:", error);
  }
}
initialLoad()

breedSelect.addEventListener("change", handleBreedSelect);
async function handleBreedSelect(event) {
  let breedId  // get the selected breed id
  if (event.target) {
    console.log("onchange")
    breedId = event.target.value
  } else {
    console.log("initial load")
    breedId = event
  }
  
  try {
    // Fetch multiple images for the selected breed
    // const response = await fetch(
    //   `https://api.thecatapi.com/v1/images/search?breed_ids=${breedId}&limit=5`
    // );

    const response = await axios({
  method: 'get',
  url: `https://api.thecatapi.com/v1/images/search?breed_ids=${breedId}&limit=5`
});
   console.log(response)
    if (!response.status) {
      throw new Error("HTTP error! status: " + response.status);
    }
    console.log(response);
    // const images = await response.json();
    const images = response.data;
    console.log(images); // check API response
    // Clear old carousel items
    clear();
     if (images.length === 0) {
      infoDump.innerHTML = `<h2>No images found for this breed.</h2>`;
      return;
    }
    // Add each image to carousel
    images.forEach((imgObj) => {
      console.log(imgObj)
      const carouselItem = createCarouselItem(imgObj.url,"Cat Image",imgObj.id);
      appendCarousel(carouselItem);
    });
    // Fetch breed info
    // const breedResponse = await fetch(`https://api.thecatapi.com/v1/breeds/${breedId}`);
    const breedResponse = await axios.get(`https://api.thecatapi.com/v1/breeds/${breedId}`);
    console.log(breedResponse);
    const breedInfo = breedResponse.data; //axios
    // const breedInfo = await breedResponse.json(); //fetch
    // Breed info in infoDump (safely check)
      infoDump.innerHTML = `
        <h2>${breedInfo.name}</h2>
        <p><strong>Origin:</strong> ${breedInfo.origin}</p>
        <p><strong>Temperament:</strong> ${breedInfo.temperament}</p>
        <p><strong>Description:</strong> ${breedInfo.description}</p>
      `;
    // Restart carousel
    start();
  } catch (error) {
    console.log("Error fetching data: " + error);
  }
}
/**
 * 5. Add axios interceptors to log the time between request and response to the console.
 * - Hint: you already have access to code that does this!
 * - Add a console.log statement to indicate when requests begin.
 * - As an added challenge, try to do this on your own without referencing the lesson material.
 */
// Create interceptor function to requests
axios.interceptors.request.use((request) => {
  // Object request.metadata the same object or empty object (sometimes there's no request.metadata object)
  request.metadata = request.metadata || {};
  // Store startTime inside request.metadata object
  request.metadata.startTime = new Date().getTime();
  // Log start request message
  console.log(`Request begin: ${request.url}`);
  // Set progressBar as 0%
  progressBar.style.width = "0%";
  // Set cursor as in progress
  document.body.style.cursor = "progress";
  // Return request result
  return request;
});

// Create interceptor function to response
axios.interceptors.response.use(
  (response) => {
    // Store endTime inside response.config.metadata object
    response.config.metadata.endTime = new Date().getTime();
    // Count difference between end and start time
    response.config.metadata.durationInMS =
      response.config.metadata.endTime - response.config.metadata.startTime;
    // Log the difference
    console.log(
      `Request took ${response.config.metadata.durationInMS} milliseconds.`
    );
    // Set progressBar as 100%
    progressBar.style.width = "100%";
    // Set cursor as default
    document.body.style.cursor = "default";
    return response;
  },
  (error) => {
    // Error always has config.metadata if request had request.metadata
    error.config.metadata.endTime = new Date().getTime();
    error.config.metadata.durationInMS =
      error.config.metadata.endTime - error.config.metadata.startTime;

    console.log(
      `ERROR: Request took ${error.config.metadata.durationInMS} milliseconds.`
    );
    throw error;
  }
);

/**
 * 6. Next, we'll create a progress bar to indicate the request is in progress.
 * - The progressBar element has already been created for you.
 *  - You need only to modify its "width" style property to align with the request progress.
 * - In your request interceptor, set the width of the progressBar element to 0%.
 *  - This is to reset the progress with each request.
 * - Research the axios onDownloadProgress config option.
 * - Create a function "updateProgress" that receives a ProgressEvent object.
 *  - Pass this function to the axios onDownloadProgress config option in your event handler.
 * - console.log your ProgressEvent object within updateProgess, and familiarize yourself with its structure.
 *  - Update the progress of the request using the properties you are given.
 * - Note that we are not downloading a lot of data, so onDownloadProgress will likely only fire
 *   once or twice per request to this API. This is still a concept worth familiarizing yourself
 *   with for future projects.
 */
function updateProgess(event) {
  if (event.lengthComputable) {
    console.log(event);
  } else {
    console.log(event);
  }
}

/**
 * 7. As a final element of progress indication, add the following to your axios interceptors:
 * - In your request interceptor, set the body element's cursor style to "progress."
 * - In your response interceptor, remove the progress cursor style from the body element.
 */
/**
 * 8. To practice posting data, we'll create a system to "favourite" certain images.
 * - The skeleton of this function has already been created for you.
 * - This function is used within Carousel.js to add the event listener as items are created.
 *  - This is why we use the export keyword for this function.
 * - Post to the cat API's favourites endpoint with the given ID.
 * - The API documentation gives examples of this functionality using fetch(); use Axios!
 * - Add additional logic to this function such that if the image is already favourited,
 *   you delete that favourite using the API, giving this function "toggle" functionality.
 * - You can call this function by clicking on the heart at the top right of any image.
 */
export async function favourite(imgId) {
  try {
    const favsResponse = await axios.get('/favourites');
    const favourites = favsResponse.data;
    const existing = favourites.find(fav => fav.image_id === imgId);
    if (existing) {
      await axios.delete(`/favourites/${existing.id}`);
      console.log("Unfavourited:", imgId);
    } else {
      await axios.post('/favourites', { image_id: imgId });
      console.log("Favourited:", imgId);
    }
  } catch (err) {
    console.error("Error toggling favourite:", err);
  }
}

/**
 * 9. Test your favourite() function by creating a getFavourites() function.
 * - Use Axios to get all of your favourites from the cat API.
 * - Clear the carousel and display your favourites when the button is clicked.
 *  - You will have to bind this event listener to getFavouritesBtn yourself.
 *  - Hint: you already have all of the logic built for building a carousel.
 *    If that isn't in its own function, maybe it should be so you don't have to
 *    repeat yourself in this section.
 */

getFavouritesBtn.addEventListener("click", getFavourites);

export async function getFavourites() {
  try {
    const response = await axios.get("/favourites");
    const favourites = response.data;

    clear();

    favourites.forEach((fav) => {
      const carouselItem = createCarouselItem(
        fav.image.url,
        "Cat Image",
        fav.image_id
      );
      appendCarousel(carouselItem);
    });

    start();
    infoDump.innerHTML = `<h2>Your Favourites</h2>`;
  } catch (error) {
    console.error("Error fetching favourites:", error);
  }
}



/**
 * 10. Test your site, thoroughly!
 * - What happens when you try to load the Malayan breed?
 *  - If this is working, good job! If not, look for the reason why and fix it!
 * - Test other breeds as well. Not every breed has the same data available, so
 *   your code should account for this.
 */
