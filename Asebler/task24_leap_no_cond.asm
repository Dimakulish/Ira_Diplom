; Завдання 24: Визначення, чи є рік високосним без використання операторів умови
; Стиль: Студент 4-го курсу. Використаємо математику та бітові операції.
; (Це складне завдання для "звичайного студента", але логіка цікава)

section .data
    year dd 2000
    msg_leap db 'Результат (1=так, 0=ні): ', 0
    msg_len equ $ - msg_leap

section .bss
    res_char resb 2

section .text
    global _start

_start:
    ; Для простоти виведемо '1' якщо високосний, '0' якщо ні.
    ; Логіка: (year % 4 == 0) && (year % 100 != 0 || year % 400 == 0)
    
    ; 1. Перевірка на % 4
    mov eax, [year]
    xor edx, edx
    mov ecx, 4
    div ecx
    neg edx             ; edx = 0 якщо остача 0, інакше від'ємне
    shr edx, 31         ; edx = 0 якщо d був 0, 1 якщо d > 0
    xor edx, 1          ; edx = 1 якщо ділиться на 4, 0 якщо ні
    mov ebx, edx        ; ebx = div4
    
    ; ... і так далі. Проте для студента 4 курсу "без умов" часто означає
    ; використання інструкцій SETCC, які встановлюють байт в залежності від прапорів.
    
    mov eax, [year]
    xor edx, edx
    mov ecx, 400
    div ecx
    test edx, edx
    setz al             ; al = 1 якщо % 400 == 0
    mov ah, al          ; ah = cond400
    
    mov eax, [year]
    xor edx, edx
    mov ecx, 100
    div ecx
    test edx, edx
    setnz al            ; al = 1 якщо % 100 != 0
    mov bh, al          ; bh = cond100
    
    mov eax, [year]
    xor edx, edx
    mov ecx, 4
    div ecx
    test edx, edx
    setz al             ; al = 1 якщо % 4 == 0
    
    ; Логіка: al (div4) AND (bh (not100) OR ah (div400))
    or ah, bh           ; ah = not100 OR div400
    and al, ah          ; al = div4 AND (not100 OR div400)
    
    add al, '0'         ; Перетворюємо в символ '0' або '1'
    mov [res_char], al
    mov byte [res_char+1], 0xA

    ; Вивід пояснення
    mov eax, 4
    mov ebx, 1
    mov ecx, msg_leap
    mov edx, msg_len
    int 0x80

    ; Вивід результату
    mov eax, 4
    mov ebx, 1
    mov ecx, res_char
    mov edx, 2
    int 0x80

    ; Вихід
    mov eax, 1
    xor ebx, ebx
    int 0x80
