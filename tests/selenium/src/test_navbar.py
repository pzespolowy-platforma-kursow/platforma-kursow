import pytest
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver import Chrome
from .conftest import BASE_URL
from .utils.user_managment import LoginManager as lm
from urllib import parse

class TestNavbar:
    # Zalogowani użytkownicy
    def test_logged_in_nav_bar(self, driver : Chrome):
        driver.get(BASE_URL)
        l = lm(driver)
        l.login()
        navbar = driver.find_element(By.XPATH, "/html/body/div/div/nav")
        start = navbar.find_element(By.LINK_TEXT, "Start")
        kursy = navbar.find_element(By.LINK_TEXT, "Kursy")

        user = driver.find_element(By.ID, "headlessui-menu-button-_r_4_")

        assert start.is_displayed() and kursy.is_displayed() and user.is_displayed()

    def test_non_logged_in_nav_bar(self, driver : Chrome):
        driver.get(BASE_URL)

        navbar = driver.find_element(By.XPATH, "/html/body/div/div/nav")
        start = navbar.find_elements(By.LINK_TEXT, "Start")
        kursy = navbar.find_element(By.LINK_TEXT, "Kursy")

        user = driver.find_elements(By.ID, "headlessui-menu-button-_r_4_")
        zaloguj = driver.find_element(By.PARTIAL_LINK_TEXT, "Zaloguj")

        assert zaloguj.is_displayed() and kursy.is_displayed()

        # Przyjnajmniej upewnij się, że elementy te są ukryte
        if(len(user)):
            assert not user[0].is_displayed()
        if(len(start)):
            assert not start[0].is_displayed()
    
    def test_nav_main(self, driver : Chrome):
        driver.get(f"{BASE_URL}/login")

        driver.find_element(By.LINK_TEXT, "Kursy").click()

        u = parse.urlparse(driver.current_url)
        assert u.path == "/"

    def test_nav_login(self, driver : Chrome):
        driver.get(BASE_URL)
        driver.find_element(By.PARTIAL_LINK_TEXT, "Zaloguj").click()

        u = parse.urlparse(driver.current_url)
        assert u.path == "/login"

    def test_nav_logout(self, driver : Chrome):
        driver.get(BASE_URL)
        l = lm(driver)
        l.login()

        assert l.check_logged()

        l.logout()

        assert not l.check_logged()

