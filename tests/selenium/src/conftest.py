#!/usr/bin/env python3
import pytest
from selenium import webdriver
from selenium.webdriver.chrome.options import Options

BASE_URL="http://localhost:5173"

@pytest.fixture
def driver():
    options = Options()
    # Ponieważ jest problem z uruchomieniem przeglądarki z gui wykorzystuje ją w trybie headless.
    options.add_argument("--headless")

    driver = webdriver.Chrome(options=options)

    driver.implicitly_wait(2)
    yield driver

    driver.quit()