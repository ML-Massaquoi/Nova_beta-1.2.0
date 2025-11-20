package com.nova.backend.notification;

import com.nova.backend.user.User;
import com.sendgrid.Method;
import com.sendgrid.Request;
import com.sendgrid.Response;
import com.sendgrid.SendGrid;
import com.sendgrid.helpers.mail.Mail;
import com.sendgrid.helpers.mail.objects.Content;
import com.sendgrid.helpers.mail.objects.Email;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.IOException;

@Service
public class MailService {

    private static final Logger log = LoggerFactory.getLogger(MailService.class);

    private final SendGrid sendGrid;
    private final String fromAddress;

    public MailService(SendGrid sendGrid,
                       @Value("${spring.mail.from}") String fromAddress) {
        this.sendGrid = sendGrid;
        this.fromAddress = fromAddress;
    }

    public void sendOtpEmail(User user, String code) {
        String subject = "Your Nova verification code";
        String body = """
                Hi %s,

                Your One-Time Password is: %s

                The code expires in 5 minutes.

                Nova Team
                """.formatted(user.getFullName(), code);

        sendEmail(user.getEmail(), subject, body);
    }

    private void sendEmail(String to, String subject, String body) {
        Mail mail = new Mail(new Email(fromAddress), subject, new Email(to), new Content("text/plain", body));
        Request request = new Request();
        try {
            request.setMethod(Method.POST);
            request.setEndpoint("mail/send");
            request.setBody(mail.build());
            Response response = sendGrid.api(request);
            log.debug("SendGrid response status={} body={}", response.getStatusCode(), response.getBody());
        } catch (IOException e) {
            log.error("Failed to send email via SendGrid", e);
        }
    }
}

