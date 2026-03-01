"""Selenium tests for login functionality."""
import pytest
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver import Chrome
from .conftest import BASE_URL
from .utils.user_managment import LoginManager



class TestLogin:
    """Test suite for login scenarios."""

    @staticmethod
    def login(driver : Chrome, email, passw):
        login = LoginManager(driver)
        driver.get(login.LOGIN_PAGE)
        login.login(email, passw)

        return login.check_logged()

    def test_login_page_loads(self, driver : Chrome):

        driver.get(LoginManager.LOGIN_PAGE)




    def test_login_correct(self, driver : Chrome):

        assert TestLogin.login(driver, LoginManager.USER_OK, LoginManager.PASS_OK)
                

    def test_login_incorrect_both(self, driver : Chrome):
        login = LoginManager(driver)

        assert not TestLogin.login(driver, LoginManager.USER_NOK, LoginManager.PASS_NOK)

    def test_login_correct_password_incorrect(self, driver : Chrome):
        assert not TestLogin.login(driver, LoginManager.USER_OK, LoginManager.PASS_NOK)

    def test_login_incorrect_password_correct(self, driver : Chrome):
        assert not TestLogin.login(driver, LoginManager.USER_NOK, LoginManager.PASS_OK)

    def test_login_no_pass(self, driver : Chrome):
        assert not TestLogin.login(driver, LoginManager.USER_OK, None)

    def test_no_login_pass(self, driver : Chrome):
        assert not TestLogin.login(driver, None, LoginManager.PASS_OK)
        
    def test_no_login_no_pass(self, driver : Chrome):
        assert not TestLogin.login(driver, None, None)
