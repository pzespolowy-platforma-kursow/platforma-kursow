# Środowisko
Komendy były wykonywane na systemie Linuxowym. W celu wykonania poniższych kroków na innych środowiskach zaleca się użycie kontenera deweloperskiego. Pliki konfiguracyjne są dostarczone razem z projektem.

W przypadku wcześniejszego utworzenia kontenera deweloperskiego należy wykonać rebuild.

# Selenium
## Instalacja
W katalogu `tests/selenium` Utworzyłem środowisko wirtualne python i je aktywowałem
```
$ python3 -m venv .venv
$ source .venv/bin/activate
```
Następnie zainstalowałem potrzebne pakiety i zapisałem listę w pliku `requirements.txt`.
Ponieważ pliki `.venv` nie są zawarte w repozytorium, w celu ponownego utworzenia wirtualnego środowiska należy wykonać
```
$ python3 -m venv .venv
$ pip install -r ./requirements.txt
```
## Wykorzystanie środowiska wirtualnego w vscode

W vscode należy wybrać plik wykonywalny środowiska zawarty w katalogu `.venv`
![Aktywowanie środowiska w vscode](venv_vscode.png)

<!--
## Instalacja Selenium IDE
Następnie zainstalowałem bibliotekę selenium
```
$ npm install -g selenium-ide
```
Konieczne w tym przypadku było również doinstalowanie biblioteki
```
$ sudo apt update && sudo apt install libnss3 libdbus-1-3 libatk1.0-0 libatk-bridge2.0-0 libcups2 libdrm2 libgtk-3-0 libgbm1 libasound2 mesa-utils
```
Odpowiednio zmodyfikowałem pliki konfiguracyjne kontenera deweloperskiego, aby zawierał selenium-ide oraz zależności.


Zainstalowałem rozszerzenie przeglądarkowe selenium IDE 
-->
## Dokumentacja

Dokumentacja jest dostępna na stronie https://www.selenium.dev/documentation/

Podane przykłady działają dla języków Python, Java, C#, Ruby, JavaScript oraz Kotlin.
Dokumentacja dotyczy narzędzi takich jak WebDriver, Grid oraz IDE.

## Wyszukiwanie elementów na stronie
Elementy można wyszukiwać na stronie za pomocą id, tagów, klas oraz XPATH.
Metoda `find_element` zwraca tylko jeden element, podczas gdy metoda `find_elements` zwraca listę elementów spełniających wymagania.
Aby zweryfikować, czy dany element istnieje można wykorzystać metodę `find_elements`, która w odróżnieniu od `find_element` zamiast wyrzucać błąd zwraca pustą listę.

XPATH pozwala na wygodną nawigację po drzewie DOM.
## Zrównoleglenie testów
Testy można zrównoleglić za pomocą narzędzia selenium grid. Pozostałe rzeczy, które dostarcza grid, to:
- Wykonywanie testów na wielu urządzeniach jednocześnie.
- Testowanie na różnych wersjach przeglądarek
- Testowanie cross-platformowe.


## Oczekiwanie na wczytanie aplikacji webowej / pojawienie się nowego elementu

Można oczekiwać za pomocą wykorzystania WebDrivera oczekującego na moment, w którym element będzie obecny w DOM. W celu wykrycia jego obecności można wykorzystać `EC.presence_of_element_located`

```python
element = WebDriverWait(driver, 10).until(
        EC.presence_of_element_located((By.ID, "myElement"))
    )

```

W przypadku tego projektu ustawiliśmy za pomocą `driver.implicitly_wait(2)` maksymalny czas oczekiwania podczas wywoływania `find_element`/`find_elements` na 2s.


## Szybkość wykonywania testów

Za pomocą komendy time zmierzyliśmy czas potrzebny na wykonanie testów. Otrzymaliśmy następujące wyniki

```
real    0m44.229s
user    0m13.361s
sys     0m4.867s
```
Z perspektywy użytkownika wywołanie programu zajmuje ok. 45s

Różnica między czasem user, a real + sys prawdopodobnie wynika z faktu, że testy dużo czekają.

## Obciążenie procesora i RAM
Zainstalowałem narzędzie pytest-monitor, a następnie wykonałem pytest logując informacje do bazy danych
```
$ pip install pytest-monitor
$ pytest --db monitor.db

```

Następnie otworzyłem wygenerowaną bazę danych za pomocą sqlite3, i pobrałem interesujące mnie informację

```
┌───────────────────────────────────────┬────────────┬────────────────────┐
│                 ITEM                  │ MEM_USAGE  │     CPU_USAGE      │
├───────────────────────────────────────┼────────────┼────────────────────┤
│ test_show_active                      │ 5.6015625  │ 0.0598505165460807 │
│ test_greeting                         │ 5.68359375 │ 0.0482559399746059 │
│ test_redirect                         │ 5.68359375 │ 0.0528615377635166 │
│ test_default_page                     │ 5.6953125  │ 0.04257791935551   │
│ test_navigation                       │ 5.70703125 │ 0.0469759116703111 │
│ test_login_page_loads                 │ 5.71484375 │ 0.0875261617791523 │
│ test_login_correct                    │ 5.73046875 │ 0.04024472276068   │
│ test_login_incorrect_both             │ 5.73828125 │ 0.0105931141498325 │
│ test_login_correct_password_incorrect │ 5.75       │ 0.0110611139831901 │
│ test_login_incorrect_password_correct │ 5.75390625 │ 0.0137529775054779 │
│ test_login_no_pass                    │ 5.7578125  │ 0.0149456717528392 │
│ test_no_login_pass                    │ 5.765625   │ 0.014775103746718  │
│ test_no_login_no_pass                 │ 5.77734375 │ 0.0119045367359184 │
│ test_course_listing                   │ 5.7890625  │ 0.0897859283138227 │
│ test_logged_in_nav_bar                │ 6.21875    │ 0.0511262729852459 │
│ test_non_logged_in_nav_bar            │ 6.21875    │ 0.0109922118721331 │
│ test_nav_main                         │ 6.21875    │ 0.0644713166474268 │
│ test_nav_login                        │ 6.21875    │ 0.0627480502052741 │
│ test_nav_logout                       │ 6.21875    │ 0.0176465744923664 │
```

## Generowanie raportów
do generowania raportów wykorzystałem narzędzie pytest-html

```
$ pip install pytest-html
$ pytest --html=report.html
```
![Wygenerowany raport](raport.png)

Został wygenerowany raport w dokumencie html. Po otworzeniu uzyskałem informacje o wykonanych testach.