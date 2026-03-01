import pytest
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver import Chrome
from .conftest import BASE_URL
from .utils.user_managment import LoginManager
from urllib import parse
import time


class TestDashboard():
    def test_redirect(self, driver : Chrome):
        driver.get(f"{BASE_URL}/dashboard")
        assert WebDriverWait(driver, 10).until(EC.url_changes("{BASE_URL}/dashboard"))
    
    def test_default_page(self, driver : Chrome):
        driver.get(f"{BASE_URL}")
        l = LoginManager(driver)
        l.login()
        driver.get(f"{BASE_URL}/dashboard")
        assert WebDriverWait(driver, 10).until(EC.url_changes("{BASE_URL}/dashboard"))

    def test_navigation(self, driver : Chrome):
        driver.get(f"{BASE_URL}")
        l = LoginManager(driver)
        l.login()
        driver.get(f"{BASE_URL}/dashboard")
        
        navbar = driver.find_element(By.XPATH, "/html/body/div/div/div/div[1]")
        links = navbar.find_elements(By.TAG_NAME, "a")
        links.pop(0)

        for link in links:
            current_url = str(driver.current_url)
            print(current_url)
            print(link)
            link.click()
            assert WebDriverWait(driver, 10).until(EC.url_changes(current_url))

