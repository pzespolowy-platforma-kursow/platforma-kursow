from typing import List
import pytest
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver import Chrome
from .conftest import BASE_URL
from .utils.user_managment import LoginManager as lm
from urllib import parse
from selenium.webdriver.remote.webelement import WebElement

class CourseElements():
    def __init__(self, title : WebElement, description : WebElement, tags : List[WebElement], author_name : WebElement, author_title : WebElement, author_image : WebElement) -> None:
        self.title = title
        self.description = description
        self.tags = tags
        self.author_name = author_name
        self.author_title = author_title
        self.author_image = author_image

class TestMainPage:
    def extract_course_info(self, course : WebElement) -> CourseElements:
        title = course.find_element(By.XPATH, "./div[2]/h3/a")
        description = course.find_element(By.XPATH, "./div[2]/p")
        tags = course.find_elements(By.XPATH, ".//*[starts-with(text(), '#')]")
        author = course.find_element(By.XPATH, "./div[3]")
        author_name = author.find_element(By.XPATH, "./div/p[1]")
        author_title = author.find_element(By.XPATH, "./div/p[2]")
        author_image = author.find_element(By.XPATH, "./img")

        return CourseElements(title, description, tags, author_name, author_title, author_image)
    
    def get_courses(self, driver : Chrome):
        return driver.find_elements(By.XPATH, "/html/body/div/div/div/div/div[2]/child::*")
    
    def validate_course_list(self, courses : List[WebElement]):
        for course in courses:
            cinfo = self.extract_course_info(course)
            assert len(cinfo.tags) > 0
            text_content = [cinfo.title, cinfo.description, cinfo.author_name, cinfo.author_title, *cinfo.tags]
            for t in text_content:
                assert t.is_displayed() and len(t.text.strip()) > 0
            assert cinfo.author_image.is_displayed()

    def test_course_listing(self, driver : Chrome):
        driver.get(BASE_URL)
        courses = self.get_courses(driver)

        self.validate_course_list(courses)

    def test_search(self, driver : Chrome):
        driver.get(BASE_URL)
        input = driver.find_element(By.XPATH, "/html/body/div/div/div/div/div[1]/div[2]/div/input")
        input.click()
        input.send_keys("Linux")

        courses = self.get_courses(driver)
        self.validate_course_list(courses)
        assert len(courses) > 0



