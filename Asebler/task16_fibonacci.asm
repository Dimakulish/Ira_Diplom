; Завдання 16: Виведення перших 10 чисел Фібоначчі
; Стиль: Студент 4-го курсу

section .data
    msg db 'Перші 10 чисел Фібоначчі:', 0xA, 0
    msg_len equ $ - msg
    space db ' ', 0

section .bss
    buffer resb 10      ; Буфер для перетворення числа в рядок

section .text
    global _start

_start:
    ; Виводимо заголовок
    mov eax, 4
    mov ebx, 1
    mov ecx, msg
    mov edx, msg_len
    int 0x80

    mov esi, 0          ; f0
    mov edi, 1          ; f1
    mov ecx, 10         ; Кількість чисел

fib_loop:
    push ecx
    
    ; Виводимо поточне число (esi)
    mov eax, esi
    push esi
    push edi
    call print_num
    pop edi
    pop esi

    ; Обчислюємо наступне
    mov eax, esi
    add eax, edi        ; next = f0 + f1
    mov esi, edi        ; f0 = f1
    mov edi, eax        ; f1 = next

    pop ecx
    loop fib_loop

    ; Новий рядок
    mov byte [buffer], 0xA
    mov eax, 4
    mov ebx, 1
    mov ecx, buffer
    mov edx, 1
    int 0x80

    ; Вихід
    mov eax, 1
    xor ebx, ebx
    int 0x80

; Підпрограма для виведення числа в eax
print_num:
    mov ebx, 10
    mov ecx, buffer + 9 ; Починаємо з кінця буфера
    mov byte [ecx], 0   ; Термінатор (не обов'язково для sys_write, але для зручності)

convert:
    dec ecx
    xor edx, edx
    div ebx
    add dl, '0'
    mov [ecx], dl
    test eax, eax
    jnz convert

    ; Вираховуємо довжину
    mov edx, buffer + 9
    sub edx, ecx

    ; Виводимо число
    push ecx
    mov eax, 4
    mov ebx, 1
    ; ecx вже вказує на початок числа
    int 0x80
    
    ; Виводимо пробіл
    mov eax, 4
    mov ebx, 1
    mov ecx, space
    mov edx, 1
    int 0x80
    pop ecx
    ret
