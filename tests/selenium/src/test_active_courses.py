import pytest
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver import Chrome
from .conftest import BASE_URL
from .utils.user_managment import LoginManager as lm
from urllib import parse
from .utils.user_managment import LoginManager
import regex

class TestActiveCourses():
    def test_show_active(self, driver : Chrome):
        driver.get(BASE_URL)
        l = LoginManager(driver)
        l.login()
        driver.get(f"{BASE_URL}/dashboard/activecourses")
        courses_container = driver.find_element(By.XPATH, "/html/body/div/div/div/div[2]/div/div[2]")
        courses = courses_container.find_elements(By.XPATH, "./child::*")
        
        for course in courses:
            title = course.find_element(By.XPATH, "./div/div[1]")
            progress = course.find_element(By.XPATH, "./div/div[2]/div[1]")
            score = course.find_element(By.XPATH, "./div/div[2]/div[2]")

            assert len(title.text.strip()) > 0
            assert regex.search(r'(\d+(?:\.\d+)?)\s*%', progress.text)
            assert regex.search(r'(\d+(?:\.\d+)?)', score.text)

    def test_greeting(self, driver : Chrome):
        driver.get(BASE_URL)
        l = LoginManager(driver)
        l.login()
        driver.get(f"{BASE_URL}/dashboard/activecourses")
        greetings = driver.find_elements(By.XPATH, f"//*[normalize-space()='Miło Cię widzieć, Testowy']")
        assert len(greetings) == 1
        assert greetings[0].is_displayed()
