; Завдання 14: Виведення символу '$' 10 разів
; Стиль: Студент 4-го курсу

section .data
    sym db '$'
    newline db 0xA

section .text
    global _start

_start:
    mov ecx, 10         ; Лічильник циклу

print_loop:
    push ecx            ; Зберігаємо ecx (системні виклики можуть його змінювати)
    
    ; Виводимо '$'
    mov eax, 4
    mov ebx, 1
    mov ecx, sym
    mov edx, 1
    int 0x80

    pop ecx             ; Відновлюємо ecx
    loop print_loop     ; ecx--, якщо ecx > 0 стрибаємо на print_loop

    ; Новий рядок
    mov eax, 4
    mov ebx, 1
    mov ecx, newline
    mov edx, 1
    int 0x80

    ; Вихід
    mov eax, 1
    xor ebx, ebx
    int 0x80
