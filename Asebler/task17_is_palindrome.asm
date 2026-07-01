; Завдання 17: Визначення, чи є рядок паліндромом
; Стиль: Студент 4-го курсу

section .data
    string db 'radar'   ; Тестове слово
    s_len equ $ - string
    yes_msg db 'Рядок є паліндромом', 0xA, 0
    yes_len equ $ - yes_msg
    no_msg db 'Рядок не є паліндромом', 0xA, 0
    no_len equ $ - no_msg

section .text
    global _start

_start:
    mov esi, string         ; Початок рядка
    mov edi, string
    add edi, s_len
    dec edi                 ; Кінець рядка (останній символ)
    
    mov ecx, s_len
    shr ecx, 1              ; ecx = s_len / 2 (кількість порівнянь)
    jz is_pali              ; Якщо довжина 0 або 1

check_loop:
    mov al, [esi]
    mov bl, [edi]
    cmp al, bl
    jne not_pali            ; Якщо символи не рівні - не паліндром
    
    inc esi
    dec edi
    loop check_loop

is_pali:
    mov eax, 4
    mov ebx, 1
    mov ecx, yes_msg
    mov edx, yes_len
    int 0x80
    jmp exit

not_pali:
    mov eax, 4
    mov ebx, 1
    mov ecx, no_msg
    mov edx, no_len
    int 0x80

exit:
    mov eax, 1
    xor ebx, ebx
    int 0x80
