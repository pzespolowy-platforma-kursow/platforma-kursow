Feature: Zakładka "Aktywne kursy" na dashboardzie
    Jako zalogowany użytkownik
    Chcę mieć dostęp do panelu dashboard
    Aby móc przeglądać i zarządzać swoimi aktywnymi kursami

    Scenario: Wyświetlanie aktywnych kursów
        Given użytkownik jest zalogowany i posiada aktywne kursy.
        When użytkownik przechodzi do zakładki "Aktywne kursy" na dashboardzie
        Then powinien zobaczyć listę swoich aktywnych kursów
        And każdy kurs powinien zawierać tytuł
        And przycisk "Kontynuuj naukę"

    Scenario: Brak aktywnych kursów
        Given użytkownik jest zalogowany i nie ma żadnych aktywnych kursów.
        When użytkownik przechodzi do zakładki "Aktywne kursy" na dashboardzie
        Then powinien zobaczyć komunikat "Brak aktywnych kursów"

    Scenario: Powitanie
        Given użytkownik jest zalogowany.
        When użytkownik przechodzi do zakładki "Aktywne kursy" na dashboardzie
        Then powinien zobaczyć powitanie z jego nazwą użytkownika