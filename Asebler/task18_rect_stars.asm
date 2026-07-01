; Завдання 18: Виведення символу '*' у формі прямокутника 5х5
; Стиль: Студент 4-го курсу

section .data
    star db '*'
    newline db 0xA

section .text
    global _start

_start:
    mov ecx, 5          ; Зовнішній цикл (рядки)

row_loop:
    push ecx            ; Зберігаємо лічильник рядків
    
    mov ecx, 5          ; Внутрішній цикл (стовпці)
col_loop:
    push ecx            ; Зберігаємо лічильник стовпців
    
    ; Виводимо '*'
    mov eax, 4
    mov ebx, 1
    mov ecx, star
    mov edx, 1
    int 0x80
    
    pop ecx
    loop col_loop       ; Кінець внутрішнього циклу

    ; Виводимо новий рядок
    mov eax, 4
    mov ebx, 1
    mov ecx, newline
    mov edx, 1
    int 0x80

    pop ecx
    loop row_loop       ; Кінець зовнішнього циклу

    ; Вихід
    mov eax, 1
    xor ebx, ebx
    int 0x80
