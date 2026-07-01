; Завдання 27: Визначення, чи є введене число з клавіатури парним без використання операторів умови
; Стиль: Студент 4-го курсу. Використаємо bitwise logic.

section .data
    prompt db 'Введіть одне число (один символ 0-9): ', 0
    p_len equ $ - prompt
    msg_res db 0xA, 'Парне (1=так, 0=ні): ', 0
    m_len equ $ - msg_res

section .bss
    char resb 1
    res_sym resb 2

section .text
    global _start

_start:
    ; Виводимо підказку
    mov eax, 4
    mov ebx, 1
    mov ecx, prompt
    mov edx, p_len
    int 0x80

    ; Зчитуємо один символ
    mov eax, 3
    mov ebx, 0
    mov ecx, char
    mov edx, 1
    int 0x80

    mov al, [char]      ; ASCII код цифри
    sub al, '0'         ; Перетворюємо в число
    
    ; Логіка: останній біт 0 -> парне. Останній біт 1 -> непарне.
    ; Нам треба інвертувати останній біт і очистити інші.
    and al, 1           ; al = 1 якщо непарне, 0 якщо парне
    xor al, 1           ; al = 1 якщо парне, 0 якщо непарне (інверсія)
    
    add al, '0'         ; Перетворюємо назад в символ '1' або '0'
    mov [res_sym], al
    mov byte [res_sym+1], 0xA

    ; Вивід пояснення
    mov eax, 4
    mov ebx, 1
    mov ecx, msg_res
    mov edx, m_len
    int 0x80

    ; Вивід результату
    mov eax, 4
    mov ebx, 1
    mov ecx, res_sym
    mov edx, 2
    int 0x80

    ; Вихід
    mov eax, 1
    xor ebx, ebx
    int 0x80
