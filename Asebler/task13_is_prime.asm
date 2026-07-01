; Завдання 13: Визначення, чи є число простим
; Стиль: Студент 4-го курсу

section .data
    num dd 17           ; Задане число
    prime_msg db 'Число є простим', 0xA, 0
    prime_len equ $ - prime_msg
    not_prime_msg db 'Число не є простим', 0xA, 0
    not_prime_len equ $ - not_prime_msg

section .text
    global _start

_start:
    mov eax, [num]
    
    cmp eax, 2
    jl not_prime        ; Менше 2 - не просте
    je is_prime         ; 2 - просте
    
    test eax, 1
    jz not_prime        ; Парне > 2 - не просте

    ; Цикл перевірки дільників від 3 до num/2
    mov ecx, 3          ; Починаємо з 3

check_loop:
    mov eax, ecx
    mul eax             ; eax = ecx * ecx
    cmp eax, [num]      ; Перевіряємо до квадратного кореня (оптимально)
    jg is_prime         ; Якщо ecx^2 > num, значить число просте

    mov eax, [num]
    xor edx, edx
    div ecx             ; num / ecx
    test edx, edx
    jz not_prime        ; Якщо ділиться без остачі - не просте

    add ecx, 2          ; Перевіряємо тільки непарні
    jmp check_loop

not_prime:
    mov eax, 4
    mov ebx, 1
    mov ecx, not_prime_msg
    mov edx, not_prime_len
    int 0x80
    jmp exit

is_prime:
    mov eax, 4
    mov ebx, 1
    mov ecx, prime_msg
    mov edx, prime_len
    int 0x80

exit:
    mov eax, 1
    xor ebx, ebx
    int 0x80
