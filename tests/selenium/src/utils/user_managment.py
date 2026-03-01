from selenium.webdriver import Chrome
from ..conftest import BASE_URL
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver import Chrome
class LoginManager():
    LOGIN_PAGE=f"{BASE_URL}/login"
    USER_OK = "Testowy"
    USER_NOK = "o"
    PASS_OK = "test"
    PASS_NOK = "o"

    def __init__(self, driver : Chrome) -> None:
        self.driver = driver

    def login(self, email_val = USER_OK, pass_val = PASS_OK):
        driver = self.driver
        if(driver.current_url != self.LOGIN_PAGE):
            login_button = driver.find_element(By.PARTIAL_LINK_TEXT, "Zaloguj")
            login_button.click()
        
        email = driver.find_element(By.ID, "email")
        if email_val is not None:
            email.click()
            email.send_keys(email_val)
        passw = driver.find_element(By.ID, "password")
        if pass_val is not None:
            passw.click()
            passw.send_keys(pass_val)
        submit = driver.find_element(By.XPATH, "/html/body/div[1]/div/div/div[2]/form/div[3]/button")
        submit.click()
        return driver.current_url != self.LOGIN_PAGE

    def logout(self):
        driver = self.driver
        user_icon = driver.find_element(By.ID, "headlessui-menu-button-_r_4_")
        user_icon.click()
        wait = WebDriverWait(driver, 2)
        logout_button = driver.find_element(By.ID, "headlessui-menu-item-_r_a_")
        logout_button.click()

    def check_logged(self):
        return len(self.driver.find_elements(By.ID, "headlessui-menu-button-_r_4_")) != 0
            