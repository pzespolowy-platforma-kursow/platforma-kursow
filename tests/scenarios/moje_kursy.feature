Feature: Moje kursy

    Jako zalogowany użytkownik
    Chcę mieć dostęp do zakładki "Moje kursy" na dashboardzie
    Aby móc zarządzać

    Scenario: Wyświetlanie moich kursów
        Given użytkownik jest zalogowany i posiada utworzone kursy.
        When użytkownik przechodzi do zakładki "Moje kursy" na dashboardzie
        Then powinien zobaczyć listę swoich kursów
        And Każdy kurs powinien zawierać nazwę, datę utworzenia, Kategorię, oraz liczbę uczestników.

    Scenario: Brak kursów
        Given użytkownik jest zalogowany i nie ma żadnych utworzonych kursów.
        When użytkownik przechodzi do zakładki "Moje kursy" na dashboardzie
        Then powinien zobaczyć pustą listę kursów

    Scenario: Wyszukiwanie w zakładce moje kursy
        Given użytkownik jest zalogowany.
        When użytkownik wpisuje frazę w polu wyszukiwania w zakładce "Moje kursy"
        Then powinien zobaczyć listę utworzonych przez siebie kursów pasujących do frazy wyszukiwania