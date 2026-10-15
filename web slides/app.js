const initialSlide = slidesConfig.slides.find(
  (slide) => slide.id === slidesConfig.initialSlideId
);

const formatRatios = {
  '4:3': '4 / 3',
  '16:9': '16 / 9'
};

function createSlide(slide) {
  const element = document.createElement('section');
  element.className = `slide w3-card slide--${slide.style}`;
  element.style.setProperty('--slide-ratio', formatRatios[slide.format]);
  element.style.setProperty('--slide-background', slide.background);
  element.id = slide.id;

  const header = document.createElement('header');
  header.className = 'slide-header';
  header.hidden = !slide.header.enabled;

  const content = document.createElement('div');
  content.className = 'slide-content';

  const footer = document.createElement('footer');
  footer.className = 'slide-footer';
  footer.hidden = !slide.footer.enabled;

  if (slide.pageNumberVisible) {
    footer.textContent = slide.number;
  }

  element.append(header, content, footer);
  return element;
}

document.getElementById('presentation').append(createSlide(initialSlide));
