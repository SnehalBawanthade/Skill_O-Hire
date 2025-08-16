const axios = require('axios');
const cheerio = require('cheerio');

const fetchCourses = async (skill) => {
  if (!skill) {
    throw new Error("Skill is required to fetch courses.");
  }

  const searchUrl = `https://www.coursera.org/search?query=${encodeURIComponent(skill)}&index=prod_all_products_term_optimization`;

  try {
    const response = await axios.get(searchUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0',
        'Accept-Language': 'en-US,en;q=0.9',
      },
    });

    const $ = cheerio.load(response.data);
    const courses = [];

    $('a[data-click-key="search.search.click.search_card"]').each((i, elem) => {
      const title = $(elem).find('h3').text().trim();
      const link = 'https://www.coursera.org' + $(elem).attr('href');
      if (title && link) {
        courses.push({ title, link });
      }
    });

    return courses.slice(0, 5); // Return top 5 only

  } catch (error) {
    console.error("❌ Error fetching courses:", error.message);
    return [];
  }
};

module.exports = fetchCourses;
