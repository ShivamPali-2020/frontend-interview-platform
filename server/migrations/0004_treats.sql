-- What somebody gave, such as "Chai,Coffee". It stands on the wall with their name, once the team has found the payment.
ALTER TABLE message ADD COLUMN things TEXT CHECK (length(things) <= 130);
