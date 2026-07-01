; Завдання 4: Виведення ASCII-коду заданого символу
; Стиль: Студент 4-го курсу. Виводимо код у десятковому форматі.

section .data
    symbol db 'A'       ; Заданий символ
    msg db 'ASCII код символу: ', 0
    msg_len equ $ - msg

section .bss
    buffer resb 4       ; Буфер для рядка з числом (до 3-х знаків + '\n')

section .text
    global _start

_start:
    ; Виводимо префікс
    mov eax, 4
    mov ebx, 1
    mov ecx, msg
    mov edx, msg_len
    int 0x80

    ; Отримуємо код символу
    movzx eax, byte [symbol] ; Завантажуємо символ у eax з розширенням нулями
    
    ; Алгоритм переводу числа (0-255) у рядок
    mov edi, buffer     ; Вказуємо на початок буфера
    add edi, 3          ; Починаємо з кінця (3 цифри)
    mov byte [edi], 0xA ; Додаємо символ нового рядка в кінець
    
    mov ecx, 10         ; Дільник
    
convert_loop:
    dec edi
    xor edx, edx        ; Очищаємо edx перед діленням
    div ecx             ; eax / 10, остача в edx
    add dl, '0'         ; Перетворюємо цифру в ASCII
    mov [edi], dl       ; Зберігаємо в буфер
    test eax, eax       ; Перевіряємо, чи залишилось щось в eax
    jnz convert_loop

    ; Вираховуємо довжину отриманого рядка
    mov edx, buffer
    add edx, 4
    sub edx, edi        ; edx = (кінець буфера) - (початок числа)

    ; Виводимо результат
    mov eax, 4
    mov ebx, 1
    mov ecx, edi
    ; edx вже містить довжину
    int 0x80

    ; Вихід
    mov eax, 1
    xor ebx, ebx
    int 0x80
