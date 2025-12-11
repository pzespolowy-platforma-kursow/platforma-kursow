Feature: Strona główna

    Jako użytkownik
    Chcę zobaczyć stronę główną
    Aby uzyskać informacje o dostępnych kursach.

    Scenario: Wyświetlanie strony głównej
        Given użytkownik znajduje się na stronie głównej.
        When strona główna się załaduje
        Then Powinien zobaczyć listę dostępnych kursów
        And Każdy kurs powinien zawierać tytuł, opis, tagi, oraz dane o twórcy kursu.

    Scenario: Wyszukiwanie kursów
        Given użytkownik znajduje się na stronie głównej.
        When użytkownik wpisuje frazę w polu wyszukiwania
        Then Powinien zobaczyć listę kursów pasujących do frazy wyszukiwania
