Feature: Dashboard

    Jako zalogowany użytkownik
    Chcę mieć dostęp do panelu dashboard
    Aby móc przeglądać i zarządzać swoimi kursami oraz wyświetlać swoje statystyki.

    Scenario: Użytkownik nie jest zalogowany
        Given użytkownik nie jest zalogowany.
        When próbuje uzyskać dostęp do dashboardu
        Then powinien zostać przekierowany na stronę logowania

    Scenario: Wybór zakładki w panelu bocznym
        Given użytkownik jest zalogowany do dashboardu.
        When użytkownik klika na zakładkę w panelu bocznym
        Then powinien zostać przekierowany do odpowiedniej sekcji dashboardu
    
    Scenario: Wyświetlenie domyślnej zakładki
        Given użytkownik jest zalogowany do dashboardu.
        When użytkownik przechodzi do dashboardu
        Then powinien zobaczyć domyślną zakładkę "Aktywne kursy"