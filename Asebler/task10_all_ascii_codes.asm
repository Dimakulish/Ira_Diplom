; Завдання 10: Виведення ASCII-кодів усіх букв алфавіту (A-Z)
; Стиль: Студент 4-го курсу

section .data
    header db 'ASCII коди великих літер:', 0xA, 0
    h_len equ $ - header

section .bss
    buffer resb 6       ; Буфер для "X: NNN\n"

section .text
    global _start

_start:
    ; Виводимо заголовок
    mov eax, 4
    mov ebx, 1
    mov ecx, header
    mov edx, h_len
    int 0x80

    mov bl, 'A'         ; Починаємо з 'A' (ASCII 65)

print_alphabet:
    push ebx            ; Зберігаємо поточний символ

    ; Формуємо рядок "X: " у буфері
    mov [buffer], bl
    mov byte [buffer+1], ':'
    mov byte [buffer+2], ' '

    ; Перетворюємо код (bl) у число
    movzx eax, bl       ; Число для перетворення
    mov edi, buffer+5   ; Кінцевий байт (перед '\n')
    mov byte [buffer+6], 0xA ; Новий рядок
    
    mov cx, 10
    
    ; Маленький цикл перетворення двоцифрового/трицифрового числа
    mov dl, al
    xor ax, ax
    mov al, dl
    
    div cl              ; al = десятки, ah = одиниці
    add ah, '0'
    mov [buffer+5], ah
    
    xor ah, ah
    div cl              ; al = сотні, ah = десятки
    add ah, '0'
    mov [buffer+4], ah
    
    add al, '0'         ; сотні
    mov [buffer+3], al

    ; Вивід сформованого рядка "A: 065\n"
    mov eax, 4
    mov ebx, 1
    mov ecx, buffer
    mov edx, 7
    int 0x80

    pop ebx             ; Повертаємо символ
    inc bl              ; Наступна літера
    cmp bl, 'Z'         ; Дойшли до кінця?
    jle print_alphabet  ; Якщо ні, повторюємо

    ; Вихід
    mov eax, 1
    xor ebx, ebx
    int 0x80
